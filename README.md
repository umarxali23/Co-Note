# Co-Note
Co-Note: a Reddit-style study notes platform with private Discord-style personal spaces. Built with React, Node/Express and PostgreSQL.



Co-Note is a study-notes website for university students. Notes are shared in course workspaces, where classmates can vote on them and discuss them in threaded comments. Each student also has a private My Space for keeping their own notes.

Built for CS344 Web Engineering.

## Features

- Sign up and log in with JWT authentication
- Pick 1 or 2 courses when you create an account, then search for and join more
- A separate page for each course, with its own notes, topics and About panel
- Create notes with a type (Summary, Explanation, Revision or Question) and a topic
- Upvote and downvote notes, and sort them by top or newest
- Threaded comments with their own votes
- Course owners can edit their workspace, remove members and delete notes
- My Space: private courses and threads where you type notes and attach images
- Save any feed note to My Space, with a link back to the original
- Search across courses and notes
- Notifications for comments and replies on your notes

## Tech stack

- Front end: React
- Back end: Node.js and Express
- Database: PostgreSQL
- Authentication: JWT, with bcrypt password hashing

## Not included

Real-time chat, file version history and working invite links. The Invite buttons are placeholders.
