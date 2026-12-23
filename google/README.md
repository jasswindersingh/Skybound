# Connect a private player spreadsheet

1. Sign into the Google account that should own the data. Create a blank spreadsheet at https://sheets.new and leave sharing set to Restricted.
2. In the spreadsheet choose **Extensions → Apps Script**. Replace the editor contents with [Code.gs](Code.gs) and save.
3. Select **setup** in the toolbar and click **Run**. Review the requested spreadsheet access and authorize your own project. Check that the Players tab appears.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Deploy and copy the web app URL ending in /exec. Only the script needs public access. Never publish the spreadsheet.
5. Set the environment variable VELLUNORI_SIGNUP_URL to that web app URL before running npm run build. Publish the resulting dist/index.html to the gh-pages branch. The URL is public. Never put credentials or a sheet link in the game.
6. Test in a private window with your own address and verify the Players row. Review access regularly and delete unneeded records.

The form sends name, email, consent and a random request ID to Google. The sheet holds timestamp, name, email and ID. Reloading requires registration again. This is a client-side gate with no email verification. Public endpoints may receive spam. The web app has no read API. If your organization disables anonymous access, this setup will not work.
