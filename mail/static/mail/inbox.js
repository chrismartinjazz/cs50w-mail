document.addEventListener("DOMContentLoaded", function () {
  // Use buttons to toggle between views
  document
    .querySelector("#inbox")
    .addEventListener("click", () => load_mailbox("inbox"));
  document
    .querySelector("#sent")
    .addEventListener("click", () => load_mailbox("sent"));
  document
    .querySelector("#archived")
    .addEventListener("click", () => load_mailbox("archive"));
  document.querySelector("#compose").addEventListener("click", compose_email);

  // By default, load the inbox
  load_mailbox("inbox");

  // Send email when form submitted
  document.querySelector("#compose-form").onsubmit = () => {
    fetch("/emails", {
      method: "POST",
      body: JSON.stringify({
        recipients: document.querySelector("#compose-recipients").value,
        subject: document.querySelector("#compose-subject").value,
        body: document.querySelector("#compose-body").value,
      }),
    })
      .then((response) => response.json())
      .then((result) => {
        console.log(result);
        load_mailbox("sent");
      })
      .catch((error) => {
        console.log(error);
      });
    return false;
  };
});

function compose_email() {
  // Show compose view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#email-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "block";

  // Clear out composition fields
  document.querySelector("#compose-recipients").value = "";
  document.querySelector("#compose-subject").value = "";
  document.querySelector("#compose-body").value = "";
}

function load_mailbox(mailbox) {
  // Show the mailbox and hide other views
  document.querySelector("#emails-view").style.display = "block";
  document.querySelector("#compose-view").style.display = "none";
  document.querySelector("#email-view").style.display = "none";

  // Show the mailbox name
  document.querySelector("#emails-view").innerHTML =
    `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  fetch(`/emails/${mailbox}`)
    .then((response) => response.json())
    .then((emails) => {
      const listGroupDiv = document.createElement("div");
      listGroupDiv.classList.add("list-group");
      emails.forEach((email) => {
        const emailDiv = document.createElement("div");
        emailDiv.innerHTML = `
          <div class="border">
            <div>${email.sender}: ${email.subject}</div>
            <div>${email.timestamp}<div>
          </div>`;
        if (email.read) {
          emailDiv.classList.add("bg-secondary");
        } else {
          emailDiv.classList.add("bg-white");
        }
        emailDiv.addEventListener("click", () => {
          view_email(email.id);
        });
        document.querySelector("#emails-view").append(emailDiv);
      });
    });
}

function view_email(id) {
  // Show email view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "none";
  document.querySelector("#email-view").style.display = "block";

  fetch(`emails/${id}`)
    .then((response) => response.json())
    .then((email) => {
      const cardDiv = document.createElement("div");
      cardDiv.classList.add("card");
    });
}
