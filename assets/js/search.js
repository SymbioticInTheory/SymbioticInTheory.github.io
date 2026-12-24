// Search for /search/. Fetches the index built by search.json and filters it
// as you type. Every word in the query must match the start of a word in a
// note's title, category, tags or description; title matches rank highest.
(function () {
  "use strict";

  var indexUrl = document.currentScript.dataset.index;
  var input = document.getElementById("search-input");
  var status = document.getElementById("search-status");
  var list = document.getElementById("search-results");
  var notes = null;

  // Lower-case, drop accents, and treat punctuation as spaces, so "poincare"
  // finds "Poincaré" and "super yang mills" finds "super-Yang–Mills".
  function normalise(text) {
    return text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  function prepare(note) {
    note.fields = [
      { text: " " + normalise(note.title), weight: 10 },
      { text: " " + normalise(note.category + " " + note.tags.join(" ")), weight: 4 },
      { text: " " + normalise(note.text), weight: 1 }
    ];
    return note;
  }

  function score(note, words, phrase) {
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var best = 0;
      note.fields.forEach(function (field) {
        if (field.text.indexOf(" " + words[i]) !== -1) best = Math.max(best, field.weight);
      });
      if (!best) return 0;
      total += best;
    }
    // Prefer notes containing the words together, in the order typed.
    note.fields.forEach(function (field) {
      if (words.length > 1 && field.text.indexOf(" " + phrase) !== -1) total += 2 * field.weight;
    });
    return total;
  }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function resultItem(note) {
    var item = element("li");
    var link = element("a", "search-result-title", note.title);
    link.href = note.url;
    item.appendChild(link);
    item.appendChild(element("p", "post-meta", note.date + " · " + note.category));
    if (note.text) item.appendChild(element("p", "search-result-text", note.text));
    return item;
  }

  function render() {
    if (!notes) return;
    var phrase = normalise(input.value);
    list.textContent = "";
    if (!phrase) {
      status.textContent = input.value.trim() ? "No notes found." : "";
      return;
    }
    var words = phrase.split(" ");
    var matches = notes
      .map(function (note) { return { note: note, score: score(note, words, phrase) }; })
      .filter(function (match) { return match.score > 0; })
      .sort(function (a, b) { return b.score - a.score; });
    status.textContent = matches.length
      ? matches.length + (matches.length === 1 ? " note" : " notes")
      : "No notes found for “" + input.value.trim() + "”.";
    matches.forEach(function (match) { list.appendChild(resultItem(match.note)); });
  }

  // Keep the address in step with the box, so a search can be linked to and
  // is still there after going back from a note.
  function updateAddress() {
    var query = input.value.trim();
    history.replaceState(null, "", location.pathname + (query ? "?q=" + encodeURIComponent(query) : ""));
  }

  input.value = new URLSearchParams(location.search).get("q") || "";
  input.addEventListener("input", function () { updateAddress(); render(); });
  input.form.addEventListener("submit", function (event) {
    event.preventDefault();
    input.blur(); // closes the on-screen keyboard on phones
  });

  if (input.value) status.textContent = "Searching…";
  fetch(indexUrl)
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) { notes = data.map(prepare); render(); })
    .catch(function () { status.textContent = "Search couldn’t load. Please refresh the page to try again."; });
})();
