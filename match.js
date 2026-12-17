import { ENV } from "./env.js";

const back = document.getElementById("back-btn");
const matchP = document.getElementById("match-p");

const description = new URLSearchParams(window.location.search).get("d");
matchP.textContent = description;

const status = document.getElementById("match-status");

back.addEventListener("click", () => {
  window.location.assign("/index.html");
});

try {
  const response = await fetch(
    "https://your-proxy.example/?https://api.typesafe.ai/v1/systemone",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.JEV_KEY}`,
        "Content-Type": "application/json",
        "x-corsfix-key": ENV.CORSFIX_KEY,
      },
      body: JSON.stringify({
        model: "jev-latest",
        state: "Help! My payouts have been failing for 3 days.",
        questions: {
          is_urgent: {
            type: "noul",
            instructions: "Does this convey urgency?",
          },
          category: {
            type: "choice",
            instructions: "What is this message about?",
            criteria: {
              billing: "Payments, invoices, or subscriptions",
              bug: "Something is broken",
              feature: "A request for new functionality",
              other: "Nothing above fits",
            },
          },
        },
      }),
    },
  );

  if (!response.ok) {
    status.textContent =
      response.status === 401
        ? "The match service could not authenticate the request."
        : "The match service is unavailable. Please try again.";
  } else {
    const data = await response.json();
    const urgency = data.answers.is_urgent.noul;
    const category = data.answers.category.choice;
    if (urgency == null || category == null) {
      throw new Error("The match service returned incomplete answers.");
    }

    console.log(urgency);
    console.log(category);
  }
} catch (error) {
  console.error(error);
  status.textContent = "Could not load the match. Please try again.";
}
