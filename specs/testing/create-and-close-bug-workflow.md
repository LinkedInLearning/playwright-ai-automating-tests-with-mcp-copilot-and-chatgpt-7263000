# BuggyBoard: Create a Bug and Mark It Closed

This walkthrough shows how to log in, create a bug, change its state to Closed, and verify the saved state in the board.

## Prerequisites

- Start BuggyBoard using the repository's normal development command.
- Open the frontend at `http://localhost:5173/login`.
- Use a test account from the repository's `users.json`.

## Steps

1. **Open the login page.**  
   [Login page](../../playwright-screenshots/workflow-01-login.png)

2. **Enter the test account credentials and log in.**  
   The board appears after a successful login.  
   [Credentials entered](../../playwright-screenshots/workflow-02-credentials-entered.png) · [Board after login](../../playwright-screenshots/workflow-03-board.png)

3. **Click `New Bug`** to open the create dialog.  
   [Create bug dialog](../../playwright-screenshots/workflow-04-create-dialog.png)

4. **Fill in the bug details.**  
   This walkthrough used the title `Walkthrough bug 20261216-1821` and a short description. Severity remained at its default, MID; the signed-in user remained the owner. Click **Save**.  
   [Create form filled](../../playwright-screenshots/workflow-05-create-form-filled.png) · [Bug on board](../../playwright-screenshots/workflow-06-bug-created.png)

5. **Open the new bug from its board row.**  
   [Edit dialog with the initial Open state](../../playwright-screenshots/workflow-07-edit-dialog-open.png)

6. **Change State to `Closed` and click `Save`.**  
   [Closed selected](../../playwright-screenshots/workflow-08-state-closed-selected.png) · [State saved](../../playwright-screenshots/workflow-09-state-saved.png)

7. **Click the `Closed` filter** to verify the bug appears in the closed-bug list.  
   [Closed filter verification](../../playwright-screenshots/workflow-10-closed-filter-verification.png)

## Result

The bug is saved with state `CLOSED` and appears when the board's Closed filter is selected. The walkthrough bug remains in the app as example data.
