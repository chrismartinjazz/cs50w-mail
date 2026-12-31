# CS50W Mail

## Users

- Superuser
  - admin | password
- Users
  - chris@example.com | password
  - john@example.com | password

## API

### Get all emails

`GET /emails/<str:mailbox>`

Sample response:

```json
[
  {
    "id": 100,
    "sender": "foo@example.com",
    "recipients": ["bar@example.com"],
    "subject": "Hello!",
    "body": "Hello, world!",
    "timestamp": "Jan 2 2020, 12:00 AM",
    "read": false,
    "archived": false
  },
  {
    "id": 95,
    "sender": "baz@example.com",
    "recipients": ["bar@example.com"],
    "subject": "Meeting Tomorrow",
    "body": "What time are we meeting?",
    "timestamp": "Jan 1 2020, 12:00 AM",
    "read": true,
    "archived": false
  }
]
```

Sample JavaScript code:

```js
fetch("/emails/inbox")
  .then((response) => response.json())
  .then((emails) => {
    // Print emails
    console.log(emails);

    // ... do something else with emails ...
  });
```

Error response:

```json
{ "error": "Invalid mailbox." }
```

Email JSON object:

```json
{
  archived: false,
  body: "body",
  id: 9,
  read: true,
  recipients: ['chris@example.com'],
  sender: "chris@example.com",
  subject: "",
  timestamp: "Dec 30 2026, 09:09 AM"
}
{
        "id": 100,
        "sender": "foo@example.com",
        "recipients": ["bar@example.com"],
        "subject": "Hello!",
        "body": "Hello, world!",
        "timestamp": "Jan 2 2020, 12:00 AM",
        "read": false,
        "archived": false
}
```

```html
`
<div>${email.sender}</div>
<div>${email.subject}</div>
<div>
  ${email.timestamp}
  <div>`</div>
</div>
```

## View Email

```html
<div class="card">
  <div class="card-header">
    <div class="card-title">${email.subject}</div>
    <div class="card-subtitle">From: ${email.sender}</div>
    <div class="card-text">To: ${email.recipients.join(" ")}</div>
  </div>
  <div class="card-body">
    <div class="card-text">{email.body}</div>
  </div>
  <div class="card-footer">
    <div class="card-text">${email.timestamp}</div>
  </div>
</div>
```

## Specification

- [x] Send Mail: When a user submits the email composition form, add JavaScript code to actually send the email.
  - [x] You’ll likely want to make a POST request to /emails, passing in values for recipients, subject, and body.
  - [x] Once the email has been sent, load the user’s sent mailbox.
- [x] Mailbox: When a user visits their Inbox, Sent mailbox, or Archive, load the appropriate mailbox.
  - [x] You’ll likely want to make a GET request to /emails/<mailbox> to request the emails for a particular mailbox.
  - [x] When a mailbox is visited, the application should first query the API for the latest emails in that mailbox.
  - [x] When a mailbox is visited, the name of the mailbox should appear at the top of the page (this part is done for you).
  - [x] Each email should then be rendered in its own box (e.g. as a <div> with a border) that displays who the email is from, what the subject line is, and the timestamp of the email.
  - [x] If the email is unread, it should appear with a white background. If the email has been read, it should appear with a gray background.
- [x] View Email: When a user clicks on an email, the user should be taken to a view where they see the content of that email.
  - [x] You’ll likely want to make a GET request to /emails/<email_id> to request the email.
  - [x] Your application should show the email’s sender, recipients, subject, timestamp, and body.
  - [x] You’ll likely want to add an additional div to inbox.html (in addition to emails-view and compose-view) for displaying the email. Be sure to update your code to hide and show the right views when navigation options are clicked.
  - [x] See the hint in the Hints section about how to add an event listener to an HTML element that you’ve added to the DOM.
  - [x] Once the email has been clicked on, you should mark the email as read. Recall that you can send a PUT request to /emails/<email_id> to update whether an email is read or not.
- [ ] Archive and Unarchive: Allow users to archive and unarchive emails that they have received.
  - [ ] When viewing an Inbox email, the user should be presented with a button that lets them archive the email. When viewing an Archive email, the user should be presented with a button that lets them unarchive the email. This requirement does not apply to emails in the Sent mailbox.
  - [x] Recall that you can send a PUT request to /emails/<email_id> to mark an email as archived or unarchived.
  - [x] Once an email has been archived or unarchived, load the user’s inbox.
- [x] Reply: Allow users to reply to an email.
  - [x] When viewing an email, the user should be presented with a “Reply” button that lets them reply to the email.
  - [x] When the user clicks the “Reply” button, they should be taken to the email composition form.
  - [x] Pre-fill the composition form with the recipient field set to whoever sent the original email.
  - [x] Pre-fill the subject line. If the original email had a subject line of foo, the new subject line should be Re: foo. (If the subject line already begins with Re: , no need to add it again.)
  - [x] Pre-fill the body of the email with a line like "On Jan 1 2020, 12:00 AM foo@example.com wrote:" followed by the original text of the email.

## Hints

- To create an HTML element and add an event handler to it, you can use JavaScript code like the below:

```js
const element = document.createElement("div");
element.innerHTML = "This is the content of the div.";
element.addEventListener("click", function () {
  console.log("This element has been clicked!");
});
document.querySelector("#container").append(element);
```

This code creates a new div element, sets its innerHTML, adds an event handler to run a particular function when that div is clicked on, and then adds it to an HTML element whose id is container (this code assumes that there is a HTML element whose id is container: you’ll likely want to change the argument to querySelector to be whichever element you’d like to add an element to).

- You may find it helpful to edit mail/static/mail/styles.css to add any CSS you need for the application.
- Recall that if you have a JavaScript array, you can loop over each element of that array using forEach.
- Recall that normally, for POST and PUT requests, Django requires a CSRF token to guard against potential cross-site request forgery attacks. For this project, we’ve intentionally made the API routes CSRF-exempt, so you won’t need a token. In a real-world project, though, always best to guard against such potential vulnerabilities!

## Demo Video Plan

- Register two new users:
  - user1@example.com | password
  - user2@example.com | password
- Sign in as user1@example.com
- Send Mail:

```txt
Recipient: user2@example.com
Subject: Testing our emails

Body:
Hi there, I'm testing our new email client.

Can you please hit Reply and send me a reply, then archive the email to test.

Thanks,

User 1
```

- Log out, and log in as user2@example.com.
- View Inbox
- View Email
- Archive the Email (view in Archive) then un-Archive it (view in Inbox)
- Reply to the Email

```txt
Body:
Yep, looks good! Here is my reply.

Thanks,

User 2
```

- Log out, and log in as user1@example.com
- View Inbox, open new Email
- Reply and show that the subject works correctly.
- Click through mailboxes to finish.

Video URL: https://youtu.be/F0luoRu4qWs
