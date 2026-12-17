import { ENV } from "./env.js";

const BREEDS_URL = "https://dogapi.dog/api/v2/breeds";

async function scoreAdjectives(book) {
  const adjectives = await (await fetch("adjectives.json")).json();

  const questions = {};
  for (const adjective of adjectives) {
    questions[adjective] = {
      type: "noul",
      instructions: `Does the adjective "${adjective}" describe the mood, themes, or main characters of this book?`,
    };
  }

  const response = await fetch(ENV.JEV_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ENV.JEV_KEY}`,
      "Content-Type": "application/json",
      ...ENV.JEV_HEADERS,
    },
    body: JSON.stringify({
      model: "jev-latest",
      state: { title: book.title, description: book.description },
      questions,
    }),
  });
  if (!response.ok) {
    throw new Error(`Jev response status: ${response.status}`);
  }
  const data = await response.json();

  const scores = {};
  for (const adjective of adjectives) {
    scores[adjective] = data.answers[adjective].noul;
  }
  return scores;
}

async function fetchBreeds() {
  const breeds = [];
  let url = BREEDS_URL;
  while (url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Dog API response status: ${response.status}`);
    }
    const page = await response.json();
    breeds.push(...page.data);
    url = page.links.next;
  }
  return breeds;
}

function findBestMatch(breeds, scores) {
  let best = { score: 0 };

  for (const breed of breeds) {
    const { name, images, traits } = breed.attributes;
    const adjectives = traits?.temperament?.map((a) => a.toLowerCase()) ?? [];
    if (adjectives.length === 0 || images.length === 0) continue;

    const fit = (adjective) => scores[adjective] ?? 0;
    adjectives.sort((a, b) => fit(b) - fit(a));
    const topThree = adjectives.slice(0, 3);

    const total = topThree.reduce((sum, a) => sum + fit(a), 0);
    const score = total / topThree.length;

    if (score > best.score) {
      best = { name, image: images[0], adjectives: topThree, score };
    }
  }

  return best;
}

function displayMatch(book, match) {
  document.getElementById("book-title").textContent =
    `${book.title} by ${book.authors}`;
  document.getElementById("book-description").textContent = book.description;

  const cover = document.getElementById("book-cover");
  if (book.cover) {
    cover.src = book.cover;
  } else {
    cover.hidden = true;
  }

  document.getElementById("breed-name").textContent = match.name;
  const adjectiveList = document.getElementById("adjectives");
  for (const adjective of match.adjectives) {
    const li = document.createElement("li");
    li.textContent = adjective;
    adjectiveList.appendChild(li);
  }

  const photo = document.getElementById("dog-photo");
  photo.src = match.image.medium;
  photo.alt = match.name;

  const { author, license } = match.image.attribution;
  document.getElementById("photo-credit").textContent =
    `Photo: ${author} (${license})`;

  document.getElementById("match").hidden = false;
}

document.getElementById("back-btn").addEventListener("click", () => {
  window.location.assign("index.html");
});

const status = document.getElementById("match-status");
const book = JSON.parse(sessionStorage.getItem("book"));

if (!book) {
  status.textContent = "Search for a book first.";
} else {
  try {
    const [scores, breeds] = await Promise.all([
      scoreAdjectives(book),
      fetchBreeds(),
    ]);
    displayMatch(book, findBestMatch(breeds, scores));
    status.hidden = true;
  } catch (error) {
    console.error(error);
    status.textContent = "Could not load the match. Please try again.";
  }
}
