let experience = document.getElementById("experience");
let scenes = document.querySelectorAll(".scene");
let sceneCount = document.getElementById("scene-count");
let roomNote = document.getElementById("room-note");

let beginButton = document.getElementById("begin-button");
let choiceButtons = document.querySelectorAll("[data-choice]");
let boundaryButton = document.getElementById("boundary-button");
let restartButton = document.getElementById("restart-button");

let requestSpace = document.getElementById("request-space");
let requests = document.querySelectorAll(".request");
let requestButtons = document.querySelectorAll(".request-open");

let boundarySpaces = document.getElementById("boundary-spaces");
let boundaryButtons = document.querySelectorAll(".boundary-space");
let interactionStatus = document.getElementById("interaction-status");

let quietControl = document.getElementById("quiet-control");
let quietButton = document.getElementById("hold-button");
let quietStatus = document.getElementById("hold-status");

let detailDialog = document.getElementById("request-detail");
let dialogClose = document.getElementById("dialog-close");
let detailKind = document.getElementById("detail-kind");
let detailTitle = document.getElementById("detail-title");
let detailCopy = document.getElementById("detail-copy");
let endingCopy = document.getElementById("ending-copy");

let boundaryInstructions = document.querySelector(
  "#scene-boundary .scene-copy"
);

let sceneOrder = [
  "quiet",
  "first-request",
  "pileup",
  "boundary",
  "after"
];

let selectedRequest = null;
let nowCount = 0;
let laterCount = 0;
let leaveCount = 0;

boundaryInstructions.textContent =
  "Select a request, then choose where it belongs.";

quietButton.textContent = "Make a quiet space";
quietButton.setAttribute("aria-label", "Make a quiet space");

for (let i = 0; i < requests.length; i++) {
  requests[i].removeAttribute("draggable");
}

function showScene(sceneName) {
  if (detailDialog.hasAttribute("open")) {
    detailDialog.removeAttribute("open");
  }

  for (let i = 0; i < scenes.length; i++) {
    if (scenes[i].getAttribute("data-scene") === sceneName) {
      scenes[i].removeAttribute("hidden");
    } else {
      scenes[i].setAttribute("hidden", "");
    }
  }

  experience.setAttribute("data-scene", sceneName);

  for (let i = 0; i < sceneOrder.length; i++) {
    if (sceneOrder[i] === sceneName) {
      sceneCount.textContent = "0" + (i + 1) + " / 05";
    }
  }
}

function showFirstRequest() {
  requests[0].removeAttribute("hidden");
  showScene("first-request");
  roomNote.textContent = "A request has entered the room.";
}

function showPileup(choice) {
  requests[1].removeAttribute("hidden");
  requests[2].removeAttribute("hidden");

  if (choice === "wait") {
    requests[3].removeAttribute("hidden");
    roomNote.textContent = "The first request is still waiting with you.";
  } else {
    roomNote.textContent = "One request is answered. More arrive.";
  }

  showScene("pileup");
}

function openRequest(request) {
  selectedRequest = request;
  request.classList.add("is-selected");

  let requestType = request.getAttribute("data-request");

  if (requestType === "reply") {
    detailKind.textContent = "MESSAGE";
    detailTitle.textContent = "Can you reply before class?";
    detailCopy.textContent =
      "A reply is wanted now, even though your time is already spoken for.";
  } else if (requestType === "call") {
    detailKind.textContent = "CALL";
    detailTitle.textContent = "Are you free for a quick call?";
    detailCopy.textContent =
      "The request sounds small. It still asks you to stop what you are doing.";
  } else if (requestType === "reminder") {
    detailKind.textContent = "REMINDER";
    detailTitle.textContent = "You still have something unfinished.";
    detailCopy.textContent =
      "The reminder stays visible until you decide what to do with it.";
  } else {
    detailKind.textContent = "INVITATION";
    detailTitle.textContent = "Everyone is waiting for your answer.";
    detailCopy.textContent =
      "The room makes one choice feel like everyone else's priority.";
  }

  detailDialog.setAttribute("open", "");
}

function updateCounts() {
  interactionStatus.textContent =
    "Now: " + nowCount +
    "   Later: " + laterCount +
    "   Leave: " + leaveCount;
}

function assignRequest(bucket) {
  if (selectedRequest === null) {
    interactionStatus.textContent = "Choose a request first.";
    return;
  }

  if (detailDialog.hasAttribute("open")) {
    detailDialog.removeAttribute("open");
  }

  let oldBucket = selectedRequest.getAttribute("data-bucket");

  if (oldBucket === "now") {
    nowCount = nowCount - 1;
  } else if (oldBucket === "later") {
    laterCount = laterCount - 1;
  } else if (oldBucket === "leave") {
    leaveCount = leaveCount - 1;
  }

  if (bucket === "now") {
    nowCount = nowCount + 1;
  } else if (bucket === "later") {
    laterCount = laterCount + 1;
  } else if (bucket === "leave") {
    leaveCount = leaveCount + 1;
  }

  selectedRequest.classList.remove("bucket-now");
  selectedRequest.classList.remove("bucket-later");
  selectedRequest.classList.remove("bucket-leave");
  selectedRequest.classList.remove("is-selected");

  selectedRequest.classList.add("bucket-" + bucket);
  selectedRequest.setAttribute("data-bucket", bucket);

  selectedRequest = null;
  updateCounts();
  roomNote.textContent = "A request has been placed in " + bucket + ".";
}

function makeQuiet() {
  let totalSorted = nowCount + laterCount + leaveCount;

  if (totalSorted === 0) {
    quietStatus.textContent = "Choose at least one request first.";
    return;
  }

  if (leaveCount > 0) {
    endingCopy.textContent =
      "You chose what did not need to stay with you. The requests still exist.";
  } else if (laterCount > 0) {
    endingCopy.textContent =
      "Some requests can wait. The room does not need every answer right now.";
  } else {
    endingCopy.textContent =
      "You chose what needed your attention now. The other requests can wait.";
  }

  requestSpace.classList.add("is-quiet");
  roomNote.textContent = "The room is quiet for now.";
  showScene("after");
}

function resetExperience() {
  for (let i = 0; i < requests.length; i++) {
    requests[i].setAttribute("hidden", "");
    requests[i].classList.remove("is-selected");
    requests[i].classList.remove("bucket-now");
    requests[i].classList.remove("bucket-later");
    requests[i].classList.remove("bucket-leave");
    requests[i].removeAttribute("data-bucket");
  }

  requestSpace.classList.remove("is-quiet");
  boundarySpaces.setAttribute("hidden", "");
  quietControl.setAttribute("hidden", "");

  selectedRequest = null;
  nowCount = 0;
  laterCount = 0;
  leaveCount = 0;

  interactionStatus.textContent = "No requests sorted yet.";
  quietStatus.textContent = "";
  roomNote.textContent = "The room is quiet.";

  showScene("quiet");
  updateCounts();
}

beginButton.addEventListener("click", showFirstRequest);

for (let i = 0; i < choiceButtons.length; i++) {
  choiceButtons[i].addEventListener("click", function () {
    let choice = choiceButtons[i].getAttribute("data-choice");
    showPileup(choice);
  });
}

for (let i = 0; i < requestButtons.length; i++) {
  requestButtons[i].addEventListener("click", function () {
    let request = requestButtons[i].parentElement;
    openRequest(request);
  });
}

dialogClose.addEventListener("click", function () {
  detailDialog.removeAttribute("open");
});

for (let i = 0; i < boundaryButtons.length; i++) {
  boundaryButtons[i].addEventListener("click", function () {
    let bucket = boundaryButtons[i].getAttribute("data-bucket");
    assignRequest(bucket);
  });
}

boundaryButton.addEventListener("click", function () {
  boundarySpaces.removeAttribute("hidden");
  quietControl.removeAttribute("hidden");
  showScene("boundary");
  interactionStatus.textContent = "No requests sorted yet.";
});

quietButton.addEventListener("click", makeQuiet);
restartButton.addEventListener("click", resetExperience);

function startExperience() {
  updateCounts();
  showScene("quiet");
}

startExperience();