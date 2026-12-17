import { ENV } from "./env.js";

const form = document.getElementById("form");
const titleInput = document.getElementById("book-title");
const resultDiv = document.getElementById("result");
const back = document.getElementById("back-btn");
const resultP = document.getElementById("result-p");
const resultUl = document.getElementById("result-ul");

async function searchBook(searchTerm) {
  const params = new URLSearchParams();
  params.append("q", searchTerm);
  params.append("key", ENV.GOOGLE_BOOKS_KEY);

  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?${params}`,
    );
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    return result.items
      .filter((x) => x.volumeInfo.description?.length >= 200)
      .map((x) => {
        const info = x.volumeInfo;
        return {
          title: info.title,
          authors: info.authors?.join(", ") ?? "Unknown author",
          description: info.description,
          cover: info.imageLinks?.thumbnail.replace("http:", "https:"),
        };
      });
  } catch (error) {
    console.error(error.message);
  }
}

function displayResult() {
  resultP.hidden = false;
  resultUl.hidden = true;
  resultUl.replaceChildren();
  resultP.textContent = "Searching...";

  form.hidden = true;
  resultDiv.hidden = false;
}

function displaySearch() {
  titleInput.value = "";

  resultDiv.hidden = true;
  form.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value;
  const searchResults = searchBook(title);
  displayResult();
  searchResults.then((res) => {
    if (res && res.length > 0) {
      resultP.hidden = true;
      resultUl.hidden = false;
      for (const book of res) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "match.html";
        a.textContent = `${book.title} by ${book.authors}`;
        // Remember the chosen book so the match page can read it
        a.addEventListener("click", () => {
          sessionStorage.setItem("book", JSON.stringify(book));
        });
        li.appendChild(a);
        resultUl.appendChild(li);
      }
    } else {
      resultP.textContent = "No results found!";
    }
  });
});

back.addEventListener("click", displaySearch);
