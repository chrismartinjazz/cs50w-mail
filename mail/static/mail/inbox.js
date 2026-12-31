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

function compose_email({ recipients = "", subject = "", body = "" }) {
  // Show compose view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#email-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "block";

  // Clear out composition fields
  document.querySelector("#compose-recipients").value = recipients;
  document.querySelector("#compose-subject").value = subject;
  document.querySelector("#compose-body").value = body;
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
      const emailList = generateElement({ classes: ["list-group"] });
      emails.forEach((email) => {
        const emailStub = generateEmailStub(email, mailbox);

        emailList.append(emailStub);
      });
      document.querySelector("#emails-view").append(emailList);
    });
}

function generateEmailStub(email, mailbox) {
  const firstLine = generateElement({
    text: `${email.sender}: ${email.subject}`,
  });
  const secondLine = generateElement({ text: email.timestamp });

  // Set the email classes. If the email is read it has a grey background. If unread it has a white background.
  const emailClasses = ["list-group-item", "my-1"];
  email.read === true
    ? emailClasses.push("bg-secondary")
    : emailClasses.push("bg-white");

  const emailStub = generateElement({
    classes: emailClasses,
    childElements: [firstLine, secondLine],
  });

  // Clicking on the email marks it read and opens it for reading.
  emailStub.addEventListener("click", () => {
    fetch(`emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({
        read: true,
      }),
    }).then(() => viewEmail(email.id, mailbox));
  });

  // Make the mouse cursor into a pointer when hovering over the email.
  emailStub.style.cursor = "pointer";

  return emailStub;
}

function viewEmail(id, mailbox) {
  const emailView = document.querySelector("#email-view");

  // Show email view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "none";
  emailView.style.display = "block";

  // Initialize email view
  const heading = generateElement({
    type: "h3",
    text: `View Email (${mailbox})`,
  });
  emailView.innerHTML = "";
  emailView.appendChild(heading);

  fetch(`emails/${id}`)
    .then((response) => response.json())
    .then((email) => {
      const emailDiv = generateFullEmail(email, mailbox);
      document.querySelector("#email-view").appendChild(emailDiv);
    });
}

function generateFullEmail(email, mailbox) {
  // Generate the Header
  const emailSubject = generateElement({
    type: "h5",
    classes: ["card-title"],
    text: `Subject: ${email.subject}`,
  });
  const emailSender = generateElement({
    classes: ["card-subtitle"],
    text: `Sender: ${email.sender}`,
  });
  const emailRecipients = generateElement({
    classes: ["card-text"],
    text: `Recipients: ${email.recipients.join(" ")}`,
  });
  const emailTimestamp = generateElement({
    classes: ["card-text"],
    text: `Timestamp: ${email.timestamp}`,
  });

  const headerElements = [
    emailSubject,
    emailSender,
    emailRecipients,
    emailTimestamp,
  ];
  const cardHeader = generateElement({
    classes: ["card-header"],
    childElements: headerElements,
  });

  // Generate the Body
  const emailBody = generateElement({
    type: "p",
    classes: ["card-text"],
    text: email.body,
  });

  const bodyElements = [emailBody];
  const cardBody = generateElement({
    classes: ["card-body"],
    childElements: bodyElements,
  });

  // Generate the Footer

  const footerElements = [];
  if (mailbox != "sent") {
    const emailButtonArchiveToggle = generateElement({
      type: "button",
      classes: ["btn", "btn-primary"],
      text: email.archived ? "Unarchive" : "Archive",
    });
    emailButtonArchiveToggle.addEventListener("click", () => {
      fetch(`emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({
          archived: !email.archived,
        }),
      }).then(() => load_mailbox("inbox"));
    });
    footerElements.push(emailButtonArchiveToggle);
  }
  const emailButtonReply = generateElement({
    type: "button",
    classes: ["btn", "btn-primary"],
    text: "Reply",
  });
  emailButtonReply.addEventListener("click", () => {
    compose_email({
      recipients: email.sender,
      subject: `${email.subject.slice[(0, 3)] === "Re: " ? "" : "Re: "}${email.subject}`,
      body: `On ${email.timestamp} ${email.sender} wrote: ${email.body}\r================\r`,
    });
  });
  footerElements.push(emailButtonReply);
  const cardFooter = generateElement({
    classes: ["card-footer"],
    childElements: footerElements,
  });

  // Assemble the email card
  const card = generateElement({
    classes: ["card"],
    childElements: [cardHeader, cardBody, cardFooter],
  });

  return card;
}

function generateElement({
  type = "div",
  classes = [],
  text = "",
  childElements = [],
}) {
  const element = document.createElement(type);
  classes.forEach((classToAdd) => {
    element.classList.add(classToAdd);
  });
  element.textContent = text;
  childElements.forEach((childElement) => {
    element.appendChild(childElement);
  });
  return element;
}
