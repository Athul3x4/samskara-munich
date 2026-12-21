/*
  Firebase connection for the Samskara app.

  While this is null, the "Join us" form opens the visitor's email app with
  their details filled in (to samskara.germany@gmail.com).

  To store requests in the database instead:
  1. Create a free Firebase project (Spark plan), location europe-west3 (Frankfurt).
  2. Add a Web app and paste its config object below, e.g.
       window.SAMSKARA_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
  3. Create a Firestore database and publish the rules in firestore.rules.
  These values are public by design; the rules are what protect the data.
*/
window.SAMSKARA_FIREBASE = null;
