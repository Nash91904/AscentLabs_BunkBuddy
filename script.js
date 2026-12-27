const form = document.getElementById("form");
const subjectInput = document.getElementById("subject");
const totalInput = document.getElementById("total");
const attendedInput = document.getElementById("attended");
const result = document.getElementById("result");
const list = document.getElementById("list");
const overall = document.getElementById("overall");

let subjects = JSON.parse(localStorage.getItem("subjects") || "[]");

function calculate(total, attended) {
    const percent = (attended / total) * 100;

  if (4 * attended >= 3 * total) {
    const canBunk = Math.floor((4 * attended - 3 * total) / 3);
    return { percent, safe: true, message: `You can bunk ${canBunk} more class(es).` };
  }

  const mustAttend = 3 * total - 4 * attended;
  return { percent, safe: false, message: `Attend the next ${mustAttend} class(es) in a row.` };
}

function getError(totalText, attendedText) {
   if (totalText === "" || attendedText === "") return "Fill in both numbers.";

  const total = Number(totalText);
  const attended = Number(attendedText);

  if (!Number.isInteger(total) || !Number.isInteger(attended)) return "Use whole numbers only.";
  if (total < 0 || attended < 0) return "Numbers can't be negative.";
  if (total === 0) return "Total classes must be more than 0.";
  if (attended > total) return "Attended can't be more than total.";
  return "";
}

function showResult() {
    const error = getError(totalInput.value, attendedInput.value);

   if (error) {
    result.className = "error";
    result.textContent = error;
    return;
  }

  const data = calculate(Number(totalInput.value), Number(attendedInput.value));
  result.className = data.safe ? "safe" : "low";
  result.textContent = `${data.percent.toFixed(2)}% - ${data.message}`;
}

function showSubjects() {
  list.innerHTML = "";
   let totalSum = 0;
  let attendedSum = 0;

  subjects.forEach((item, index) => {
    const data = calculate(item.total, item.attended);
    totalSum += item.total;
     attendedSum += item.attended;

    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${item.name}: ${data.percent.toFixed(2)}%. ${data.message}`;

    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => {
      subjects.splice(index, 1);
      saveAndShow();
    });

    li.append(text, button);
    list.append(li);
  });

  overall.textContent = subjects.length
    ? `Overall: ${calculate(totalSum, attendedSum).percent.toFixed(2)}%`
    : "No subjects saved yet.";
}

function saveAndShow() {
  localStorage.setItem("subjects", JSON.stringify(subjects));
  showSubjects();
}

totalInput.addEventListener("input", showResult);
attendedInput.addEventListener("input", showResult);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showResult();

  if (getError(totalInput.value, attendedInput.value)) return;

  subjects.push({
    name: subjectInput.value.trim() || "Subject " + (subjects.length + 1),
    total: Number(totalInput.value),
    attended: Number(attendedInput.value)
  });

  saveAndShow();
  form.reset();
  result.className = "";
  result.textContent = "Saved. Add another subject.";
});

showSubjects();