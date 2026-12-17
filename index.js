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
      .filter((x) => x.volumeInfo.description)
      .map((x) => {
        return {
          title: x.volumeInfo.title,
          authors: x.volumeInfo.authors.join(", "),
          description: x.volumeInfo.description,
        };
      });
  } catch (error) {
    console.error(error.message);
  }
}

function displayResult() {
  // Prep
  resultP.style.display = "block";
  resultUl.style.display = "none";
  resultUl.replaceChildren();
  resultP.textContent = "Searching...";

  // Hide others
  form.style.display = "none";

  // Show
  resultDiv.style.display = "block";
}

function displaySearch() {
  // Prep
  titleInput.value = "";

  // Hide others
  resultDiv.style.display = "none";

  // Show
  form.style.display = "flex";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value;
  const searchResults = searchBook(title);
  displayResult();
  searchResults.then((res) => {
    if (res) {
      resultP.style.display = "none";
      resultUl.style.display = "block";
      for (const book of res) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `/match.html?d=${book.description}`;
        a.textContent = `${book.title} by ${book.authors}`;
        li.appendChild(a);
        resultUl.appendChild(li);
      }
    } else {
      resultP.textContent = "No results found!";
    }
  });
});

back.addEventListener("click", displaySearch);
