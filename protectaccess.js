//This is the server js 
const express = require("express");
const fs = require("fs");
const path = require("path");
 
const app = express();


app.use(express.urlencoded({ extended: true }));
//This function is used to validate the name, to prevent empty input
function checkName(name) {
  if (!name || name.trim() === "") return false;
  const justNumbers = /^\d+$/.test(name);
  return !justNumbers;
}
//This function to make sure that the passowrd from the user meets the requirements - 10 characters long
function checkPassword(password) {
  if (password.length < 10) return false;
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  return hasLetters && hasNumbers;
}
//This function is used to validate the ID from the user 
function checkID(id) {
  if (id.includes(".")) return false;
  const idPattern = /^(\d{3}-?){3}\d{3}$/;
  return idPattern.test(id);
}



// get method to show the html form
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "protectaccess.html"));
});

//Post method for form submission
app.post("/protectaccess", (req, res) => {
  
  const name = req.body.name || "";
  const pw = req.body.pw || "";
  const IDnumber = req.body.IDnumber || "";
//This is used to validate all inputs from the user 
  const valid = checkName(name) && checkPassword(pw) && checkID(IDnumber);
//Masks the password for security pusrposes 
  const maskedPw = pw.replace(/./g, "*");
  const cleanID = IDnumber.replace(/[-.]/g, "");

  let statusHeading = valid
    ? `<h1 style="color: green;">Successful</h1>`
    : `<h1 style="color: red;">Access Denied Invalid Data</h1>`;

  const detailsText = `${name}, ${maskedPw}, ${cleanID}`;

  const logPath = path.join(__dirname, "accessresults.txt");
  //fs.appendFileSync(logPath + "\n");
  fs.appendFileSync(logPath, detailsText + "\n");
//Reads file contents 
  
  const logContent = fs.readFileSync(logPath, "utf8");
//This is responsible for send a response back to the browser
  res.send(`
    <html>
      <body>
        ${statusHeading}
        <p>${detailsText}</p>
        <hr>
        <h3>File Contents:</h3>
        <pre>${logContent}</pre>
      </body>
    </html>
  `);
});

// This starts the server
app.listen(3001, () => {
  console.log("Server running at http://localhost:3001");
});
