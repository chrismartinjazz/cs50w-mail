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
  element.innerText = text;
  childElements.forEach((childElement) => {
    element.appendChild(childElement);
  });
  return element;
}

function load_mailbox(mailbox) {
  // Show the mailbox and hide other views
  const emailsView = document.querySelector("#emails-view");
  emailsView.style.display = "block";
  document.querySelector("#compose-view").style.display = "none";
  document.querySelector("#email-view").style.display = "none";

  // Show the mailbox name
  emailsView.innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  // Generate the list of email "stubs" and add them to the view
  fetch(`/emails/${mailbox}`)
    .then((response) => response.json())
    .then((emails) => {
      const emailList = generateElement({
        classes: ["list-group", "list-group-flush"],
      });
      emails.forEach((email) => {
        const emailStub = generateEmailStub(email, mailbox);
        emailList.append(emailStub);
      });
      emailsView.append(emailList);
    })
    .catch((error) => console.log(error));
}

function generateEmailStub(email, mailbox) {
  const firstLine = generateElement({
    text: `${email.sender}: ${email.subject}`,
  });
  const secondLine = generateElement({ text: email.timestamp });

  // Set the classes for the email "stub".
  // If the email is read it has a light grey background.
  // If unread it has a white background.
  const emailClasses = ["list-group-item", "border", "my-1", "p-2"];
  email.read ? emailClasses.push("bg-light") : emailClasses.push("bg-white");

  const emailStub = generateElement({
    classes: emailClasses,
    childElements: [firstLine, secondLine],
  });
  emailStub.addEventListener("click", () => {
    handleOpenEmail(email, mailbox);
  });
  emailStub.style.cursor = "pointer";

  return emailStub;
}

function handleOpenEmail(email, mailbox) {
  // Clicking on the email marks the email read and opens it for viewing.
  if (!email.read) {
    fetch(`emails/${email.id}`, {
      method: "PUT",
      body: JSON.stringify({
        read: true,
      }),
    })
      .then(() => viewEmail(email.id, mailbox))
      .catch((error) => console.log(error));
  } else {
    viewEmail(email.id, mailbox);
  }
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

  // Get the email and show it in the email view.
  fetch(`emails/${id}`)
    .then((response) => response.json())
    .then((email) => {
      const emailDiv = generateFullEmail(email, mailbox);
      document.querySelector("#email-view").appendChild(emailDiv);
    })
    .catch((error) => console.log(error));
}

function generateFullEmail(email, mailbox) {
  const cardHeader = generateEmailHeader(email);
  const cardBody = generateEmailBody(email);
  const cardFooter = generateEmailFooter(email, mailbox);

  const card = generateElement({
    classes: ["card"],
    childElements: [cardHeader, cardBody, cardFooter],
  });

  return card;
}

function generateEmailHeader(email) {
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

  return generateElement({
    classes: ["card-header"],
    childElements: headerElements,
  });
}

function generateEmailBody(email) {
  const emailBody = generateElement({
    type: "p",
    classes: ["card-text"],
    text: email.body,
  });

  const bodyElements = [emailBody];
  return generateElement({
    classes: ["card-body"],
    childElements: bodyElements,
  });
}

function generateEmailFooter(email, mailbox) {
  const footerElements = [];

  if (mailbox != "sent") {
    const emailButtonArchiveToggle = generateElement({
      type: "button",
      classes: ["btn", "btn-primary"],
      text: email.archived ? "Unarchive" : "Archive",
    });
    emailButtonArchiveToggle.addEventListener("click", () =>
      toggleArchived(email),
    );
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
      subject: `${email.subject.slice(0, 4) === "Re: " ? "" : "Re: "}${email.subject}`,
      body: `On ${email.timestamp} ${email.sender} wrote: ${email.body}\r================\r`,
    });
  });
  footerElements.push(emailButtonReply);

  return generateElement({
    classes: ["card-footer"],
    childElements: footerElements,
  });
}

function toggleArchived(email) {
  fetch(`emails/${email.id}`, {
    method: "PUT",
    body: JSON.stringify({
      archived: !email.archived,
    }),
  })
    .then(() => load_mailbox("inbox"))
    .catch((error) => console.log(error));
}
