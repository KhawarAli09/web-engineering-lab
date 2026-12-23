# Session vs JWT

| Question | Session | JWT |
|---|---|---|
| Where are the user details kept? | In the server-side database. | Inside the JWT payload. |
| Is the database checked on every request? | Yes, to validate the session. | Usually no. |
| Can the server log a user out at once? | Yes, by deleting the session. | Not easily; usually requires token revocation or another mechanism. |
| What can someone read from the ticket? | The session ID is an opaque random value. | The payload and its user details can be read. |
# Task 6: OAuth and Passkeys

### 1. Does our app see your Google password?
No, our app does not see the Google password because the user enters it only on Google's login page.

### 2. What is the ID token for?
The ID token confirms the user's identity and provides information about the authenticated user.

### 3. What does state protect against?
The state parameter protects against Cross-Site Request Forgery (CSRF) attacks during the OAuth login process.

### 4. Why is a passkey hard to steal with a fake website?
A passkey is linked to the legitimate website's domain, so a fake website cannot use it to authenticate with the real website.