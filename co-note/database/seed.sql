INSERT INTO users (name, email, password) VALUES
  ('Aisha Khan', 'aisha@conote.test', '$2a$10$DGFHwP3QXTxHiBXe38UdS.Tz5Iuxl8aMR1uXsgkdiKC7rjx8bE78e'),
  ('Bilal Ahmed', 'bilal@conote.test', '$2a$10$DGFHwP3QXTxHiBXe38UdS.Tz5Iuxl8aMR1uXsgkdiKC7rjx8bE78e'),
  ('Sara Malik', 'sara@conote.test', '$2a$10$DGFHwP3QXTxHiBXe38UdS.Tz5Iuxl8aMR1uXsgkdiKC7rjx8bE78e')
ON CONFLICT (email) DO NOTHING;

UPDATE courses SET about = v.about, owner_id = u.id
FROM (VALUES
  ('CS344', 'aisha@conote.test', 'Notes and questions for Web Engineering: HTML, CSS, JavaScript, servers and databases.'),
  ('MATH-125', 'bilal@conote.test', 'Discrete Structures: logic, relations, graphs and counting.')
) v(code, email, about)
JOIN users u ON u.email = v.email
WHERE courses.code = v.code AND courses.owner_id IS NULL;

UPDATE courses SET about = 'Introduction to ICT: number systems, networks and everyday applications.' WHERE code = 'CS-117' AND about = '';
UPDATE courses SET about = 'Quantitative Reasoning for Computing: logic, proofs and induction.' WHERE code = 'CS-123' AND about = '';

INSERT INTO members (user_id, course_id)
SELECT u.id, c.id FROM (VALUES
  ('aisha@conote.test', 'CS344'), ('aisha@conote.test', 'CS-117'), ('aisha@conote.test', 'MATH-125'),
  ('bilal@conote.test', 'CS344'), ('bilal@conote.test', 'CS-123'), ('bilal@conote.test', 'MATH-125'),
  ('sara@conote.test', 'CS344'), ('sara@conote.test', 'CS-117'), ('sara@conote.test', 'CS-123')
) v(email, code)
JOIN users u ON u.email = v.email
JOIN courses c ON c.code = v.code
ON CONFLICT DO NOTHING;

INSERT INTO notes (user_id, course_id, topic, type, title, body, created_at)
SELECT u.id, c.id, v.topic, v.type, v.title, v.body, now() - v.age::interval
FROM (VALUES
  ('aisha@conote.test', 'CS344', 'REST APIs', 'Explanation', 'How a REST API works',
   E'A REST API exposes resources such as notes or users at URLs.\nThe browser uses HTTP methods: GET reads, POST creates, PUT updates and DELETE removes.\nThe server replies with JSON and a status code, for example 200 for success or 401 when the user is not logged in.', '2 days'),
  ('bilal@conote.test', 'CS344', 'HTML and CSS', 'Summary', 'Semantic HTML5 elements cheat sheet',
   E'Use header, nav, main, article, section, aside and footer instead of plain divs.\nScreen readers use these landmarks to jump around the page.\nEvery form field needs a label, and every image needs alt text.', '1 day 6 hours'),
  ('sara@conote.test', 'CS344', 'JavaScript', 'Revision', 'JavaScript async/await revision',
   E'async functions always return a promise.\nawait pauses the function until the promise settles.\nWrap await calls in try/catch to handle failed requests.', '20 hours'),
  ('aisha@conote.test', 'CS344', 'Databases', 'Question', 'When should I use a JOIN instead of two queries?',
   E'Our feed needs each note with its author name and vote total.\nIs it better to fetch them separately and combine them in JavaScript, or use one JOIN query?', '9 hours'),
  ('sara@conote.test', 'CS-117', 'Number systems', 'Summary', 'Binary, octal and hexadecimal conversion',
   E'To convert decimal to binary, divide by 2 and read the remainders upwards.\nGroup binary digits in threes for octal and in fours for hexadecimal.\nExample: 1011 0110 in binary is B6 in hexadecimal.', '3 days'),
  ('aisha@conote.test', 'CS-117', 'Networks', 'Explanation', 'What happens when you open a website',
   E'The browser asks DNS for the server address, opens a TCP connection, sends an HTTP request and receives HTML, CSS and JavaScript.\nHTTPS adds encryption on top of the same steps.', '2 days 8 hours'),
  ('bilal@conote.test', 'MATH-125', 'Relations', 'Summary', 'Properties of relations: reflexive, symmetric, transitive',
   E'Reflexive: every element is related to itself.\nSymmetric: if a is related to b then b is related to a.\nTransitive: if a is related to b and b to c then a is related to c.', '4 days'),
  ('aisha@conote.test', 'MATH-125', 'Graphs', 'Question', 'Dijkstra: how do I choose the next vertex?',
   E'In the table method, do I always pick the unvisited vertex with the smallest current distance, even if it was updated in the last step?', '5 hours'),
  ('sara@conote.test', 'CS-123', 'Logic', 'Revision', 'Truth tables and logical equivalences',
   E'Build one column per sub-expression and fill each row from left to right.\nTwo statements are equivalent when their final columns match in every row.\nDe Morgan: not (p and q) is equivalent to (not p) or (not q).', '1 day 2 hours'),
  ('bilal@conote.test', 'CS-123', 'Induction', 'Explanation', 'Ordinary induction in three steps',
   E'1. Base case: show the statement holds for the first value.\n2. Inductive hypothesis: assume it holds for k.\n3. Inductive step: prove it holds for k + 1 using the hypothesis.', '6 hours')
) v(email, code, topic, type, title, body, age)
JOIN users u ON u.email = v.email
JOIN courses c ON c.code = v.code
WHERE NOT EXISTS (SELECT 1 FROM notes n WHERE n.title = v.title);

INSERT INTO comments (note_id, user_id, body, created_at)
SELECT n.id, u.id, v.body, now() - v.age::interval
FROM (VALUES
  ('How a REST API works', 'bilal@conote.test', 'Clear summary. Worth adding that PUT replaces a resource while PATCH changes part of it.', '1 day'),
  ('How a REST API works', 'sara@conote.test', 'This helped me understand the status codes in our project.', '22 hours'),
  ('When should I use a JOIN instead of two queries?', 'bilal@conote.test', 'Use a JOIN. One round trip to the database is faster and the database can use its indexes.', '7 hours'),
  ('Dijkstra: how do I choose the next vertex?', 'bilal@conote.test', 'Yes, always the unvisited vertex with the smallest current distance.', '4 hours'),
  ('Ordinary induction in three steps', 'aisha@conote.test', 'The inductive hypothesis step always confuses me. Thanks for making it simple.', '5 hours')
) v(title, email, body, age)
JOIN notes n ON n.title = v.title
JOIN users u ON u.email = v.email
WHERE NOT EXISTS (SELECT 1 FROM comments m WHERE m.note_id = n.id AND m.body = v.body);

INSERT INTO comments (note_id, user_id, parent_id, body, created_at)
SELECT p.note_id, u.id, p.id, v.body, now() - v.age::interval
FROM (VALUES
  ('Use a JOIN. One round trip to the database is faster and the database can use its indexes.', 'aisha@conote.test', 'Thanks, I will switch our feed query to a JOIN.', '6 hours'),
  ('Clear summary. Worth adding that PUT replaces a resource while PATCH changes part of it.', 'aisha@conote.test', 'Good point, I will add a PATCH example.', '20 hours')
) v(parent_body, email, body, age)
JOIN comments p ON p.body = v.parent_body
JOIN users u ON u.email = v.email
WHERE NOT EXISTS (SELECT 1 FROM comments m WHERE m.parent_id = p.id AND m.body = v.body);

INSERT INTO votes (user_id, note_id, value)
SELECT u.id, n.id, v.value FROM (VALUES
  ('bilal@conote.test', 'How a REST API works', 1), ('sara@conote.test', 'How a REST API works', 1),
  ('aisha@conote.test', 'Semantic HTML5 elements cheat sheet', 1), ('sara@conote.test', 'Semantic HTML5 elements cheat sheet', 1),
  ('aisha@conote.test', 'JavaScript async/await revision', 1), ('bilal@conote.test', 'JavaScript async/await revision', -1),
  ('bilal@conote.test', 'When should I use a JOIN instead of two queries?', 1),
  ('aisha@conote.test', 'Binary, octal and hexadecimal conversion', 1),
  ('bilal@conote.test', 'What happens when you open a website', 1), ('sara@conote.test', 'What happens when you open a website', 1),
  ('aisha@conote.test', 'Properties of relations: reflexive, symmetric, transitive', 1), ('sara@conote.test', 'Properties of relations: reflexive, symmetric, transitive', 1),
  ('bilal@conote.test', 'Truth tables and logical equivalences', 1),
  ('sara@conote.test', 'Ordinary induction in three steps', 1), ('aisha@conote.test', 'Ordinary induction in three steps', 1)
) v(email, title, value)
JOIN users u ON u.email = v.email
JOIN notes n ON n.title = v.title
ON CONFLICT DO NOTHING;

INSERT INTO comment_votes (user_id, comment_id, value)
SELECT u.id, m.id, 1 FROM comments m, users u
WHERE m.body LIKE 'Use a JOIN.%' AND u.email = 'aisha@conote.test'
ON CONFLICT DO NOTHING;

INSERT INTO spaces (user_id, name)
SELECT u.id, 'Web Engineering' FROM users u
WHERE u.email = 'aisha@conote.test' AND NOT EXISTS (SELECT 1 FROM spaces s WHERE s.user_id = u.id AND s.name = 'Web Engineering');

INSERT INTO threads (space_id, name)
SELECT s.id, t.name FROM spaces s
JOIN users u ON u.id = s.user_id AND u.email = 'aisha@conote.test' AND s.name = 'Web Engineering'
CROSS JOIN (VALUES ('General'), ('REST')) t(name)
WHERE NOT EXISTS (SELECT 1 FROM threads x WHERE x.space_id = s.id AND x.name = t.name);

INSERT INTO entries (thread_id, body, saved, note_id, created_at)
SELECT t.id, E'Project checklist\n\nLogin and registration done.\nNext: comments and My Space.', false, NULL, now() - interval '3 hours'
FROM threads t JOIN spaces s ON s.id = t.space_id JOIN users u ON u.id = s.user_id
WHERE u.email = 'aisha@conote.test' AND t.name = 'General'
AND NOT EXISTS (SELECT 1 FROM entries e WHERE e.thread_id = t.id AND e.body LIKE 'Project checklist%');

INSERT INTO entries (thread_id, body, saved, note_id, created_at)
SELECT t.id, n.title || E'\n\n' || n.body, true, n.id, now() - interval '2 hours'
FROM threads t JOIN spaces s ON s.id = t.space_id JOIN users u ON u.id = s.user_id
JOIN notes n ON n.title = 'Semantic HTML5 elements cheat sheet'
WHERE u.email = 'aisha@conote.test' AND t.name = 'General'
AND NOT EXISTS (SELECT 1 FROM entries e WHERE e.thread_id = t.id AND e.note_id = n.id);

INSERT INTO users (name, email, password) VALUES
  ('Hamza Raza', 'hamza@conote.test', '$2a$10$DGFHwP3QXTxHiBXe38UdS.Tz5Iuxl8aMR1uXsgkdiKC7rjx8bE78e'),
  ('Mariam Tariq', 'mariam@conote.test', '$2a$10$DGFHwP3QXTxHiBXe38UdS.Tz5Iuxl8aMR1uXsgkdiKC7rjx8bE78e')
ON CONFLICT (email) DO NOTHING;

INSERT INTO members (user_id, course_id)
SELECT u.id, c.id FROM users u CROSS JOIN courses c
WHERE u.email LIKE '%@conote.test'
ON CONFLICT DO NOTHING;

INSERT INTO notes (user_id, course_id, topic, type, title, body, created_at)
SELECT u.id, c.id, v.topic, v.type, v.title, v.body, now() - v.age::interval
FROM (VALUES
  ('hamza@conote.test', 'CS344', 'Browser storage', 'Explanation', 'localStorage vs sessionStorage vs cookies',
   $b$localStorage keeps data until you clear it, and it stays after the browser is closed.
sessionStorage keeps data only for one tab and is cleared when the tab closes.
Cookies are small, are sent to the server with every request, and can have an expiry date.
We store the login token in the browser, so it matters which one we pick: anything in localStorage can be read by JavaScript running on the page.$b$, '3 days 4 hours'),
  ('mariam@conote.test', 'CS344', 'JavaScript', 'Question', 'Why does my fetch print a Promise instead of the data?',
   $b$I wrote const data = fetch('/api/notes') and console.log(data) shows Promise { pending }.
I tried .json() on it and got an error. What am I missing?$b$, '2 days 3 hours'),
  ('hamza@conote.test', 'CS344', 'CSS', 'Summary', 'Flexbox vs Grid: when to use which',
   $b$Flexbox lays items out in one direction, a row or a column. Good for navbars, button groups and centering.
Grid lays items out in rows and columns together. Good for whole page layouts and card galleries.
You can combine them: grid for the page, flexbox inside each card.$b$, '1 day 10 hours'),
  ('mariam@conote.test', 'CS344', 'Express', 'Revision', 'Express middleware: order matters',
   $b$Middleware runs in the order it is written.
express.json() must come before any route that reads req.body.
An auth check must come before the routes it protects.
Error handlers go last, and call next() or send a response so the request does not hang.$b$, '14 hours'),
  ('bilal@conote.test', 'CS344', 'HTTP', 'Summary', 'HTTP status codes I keep forgetting',
   $b$200 OK, 201 Created, 204 No Content.
301 Moved Permanently, 304 Not Modified.
400 Bad Request, 401 Not logged in, 403 Logged in but not allowed, 404 Not Found.
500 Server error.
Easy mix-up: 401 means we do not know who you are, 403 means we know and you are not allowed.$b$, '6 hours'),

  ('sara@conote.test', 'CS-117', 'Hardware', 'Summary', 'RAM vs ROM vs cache',
   $b$RAM is temporary working memory. It is fast and loses its contents when power is off.
ROM keeps its contents without power and holds start-up instructions.
Cache is a very small, very fast memory close to the CPU that stores recently used data.
Order from fastest to slowest: registers, cache, RAM, storage.$b$, '4 days'),
  ('hamza@conote.test', 'CS-117', 'Networks', 'Question', 'Is Wi-Fi the same thing as the internet?',
   $b$My roommate says the internet is down every time the Wi-Fi light blinks.
Are they not different things? Wi-Fi connects my phone to the router, but what is the router connected to?$b$, '3 days 2 hours'),
  ('aisha@conote.test', 'CS-117', 'Digital logic', 'Revision', 'Logic gates quick revision',
   $b$AND gives 1 only if both inputs are 1.
OR gives 1 if at least one input is 1.
NOT flips the input.
NAND and NOR are AND and OR followed by NOT.
XOR gives 1 only when the inputs are different.$b$, '1 day 20 hours'),
  ('mariam@conote.test', 'CS-117', 'Operating systems', 'Explanation', 'What does an operating system actually do?',
   $b$It manages the processor (which program runs when), memory (who gets how much), files and storage, and devices like the keyboard and printer.
It also gives programs a standard way to ask for these things, so each program does not need to know the hardware.
Examples: Windows, Linux, macOS, Android.$b$, '1 day'),
  ('bilal@conote.test', 'CS-117', 'Cloud', 'Summary', 'Cloud service models: IaaS, PaaS, SaaS',
   $b$IaaS: you rent virtual machines and storage and manage the software yourself.
PaaS: you rent a platform and only deploy your code, for example a hosting service for web apps.
SaaS: you use finished software through the browser, for example email or online documents.$b$, '8 hours'),

  ('sara@conote.test', 'MATH-125', 'Counting', 'Explanation', 'Permutations vs combinations',
   $b$Use a permutation when order matters: P(n, r) = n! / (n - r)!.
Use a combination when order does not matter: C(n, r) = n! / (r! (n - r)!).
Example: choosing a president and a secretary from 5 people is P(5, 2) = 20. Choosing 2 people for a committee is C(5, 2) = 10.$b$, '5 days'),
  ('hamza@conote.test', 'MATH-125', 'Relations', 'Summary', 'Equivalence relations and partitions',
   $b$A relation is an equivalence relation if it is reflexive, symmetric and transitive.
Each equivalence relation splits the set into equivalence classes. The classes do not overlap and together cover the whole set.
Example: congruence modulo 3 on the integers has three classes, the remainders 0, 1 and 2.$b$, '3 days 8 hours'),
  ('mariam@conote.test', 'MATH-125', 'Counting', 'Explanation', 'Pigeonhole principle with examples',
   $b$If n + 1 items go into n boxes, at least one box has two items.
Example: among any 13 people, at least two were born in the same month.
Generalised form: with N items in k boxes, some box has at least ceil(N / k) items.$b$, '2 days 6 hours'),
  ('aisha@conote.test', 'MATH-125', 'Graphs', 'Revision', 'Walk, trail, path, circuit: the differences',
   $b$Walk: a sequence of vertices and edges, anything repeated.
Trail: a walk with no repeated edges.
Path: a walk with no repeated vertices.
Circuit: a closed trail. Cycle: a closed path.
Euler circuit uses every edge once. Hamilton cycle visits every vertex once.$b$, '1 day 4 hours'),
  ('sara@conote.test', 'MATH-125', 'Graphs', 'Question', 'Adjacency matrix or adjacency list for Dijkstra?',
   $b$Our sheet gives a graph as a matrix but the textbook uses lists.
Does the choice change the answer, or only how fast the algorithm runs on a big graph?$b$, '7 hours'),

  ('aisha@conote.test', 'CS-123', 'Logic', 'Explanation', 'Negating quantifiers',
   $b$not (for all x, P(x)) is the same as: there exists x such that not P(x).
not (there exists x such that P(x)) is the same as: for all x, not P(x).
Example: the negation of "every student passed" is "at least one student did not pass".$b$, '4 days 2 hours'),
  ('mariam@conote.test', 'CS-123', 'Proofs', 'Summary', 'Direct proof vs proof by contradiction',
   $b$Direct proof: assume the hypothesis and reach the conclusion step by step.
Contradiction: assume the statement is false and show that this leads to something impossible.
Contrapositive: to prove "if p then q", prove "if not q then not p" instead.$b$, '2 days 20 hours'),
  ('hamza@conote.test', 'CS-123', 'Induction', 'Question', 'Induction base case when the statement starts at n = 4',
   $b$I need to prove 2^n is greater than n^2 for n of at least 5, and the statement is false for n = 3 and 4.
Do I check the base case at n = 5? What do I assume in the inductive step?$b$, '1 day 12 hours'),
  ('bilal@conote.test', 'CS-123', 'Logic', 'Revision', 'Rules of inference cheat sheet',
   $b$Modus ponens: from p and (p implies q), conclude q.
Modus tollens: from (p implies q) and not q, conclude not p.
Hypothetical syllogism: from (p implies q) and (q implies r), conclude (p implies r).
Disjunctive syllogism: from (p or q) and not p, conclude q.$b$, '19 hours'),
  ('sara@conote.test', 'CS-123', 'Sets', 'Explanation', 'Element vs subset: the notation mix-up',
   $b$2 is an element of {1, 2, 3}, written with the element symbol.
{2} is a subset of {1, 2, 3}, written with the subset symbol.
Be careful: {2} is not an element of {1, 2, 3}, but it is an element of {{2}, 3}.$b$, '5 hours')
) v(email, code, topic, type, title, body, age)
JOIN users u ON u.email = v.email
JOIN courses c ON c.code = v.code
WHERE NOT EXISTS (SELECT 1 FROM notes n WHERE n.title = v.title);

INSERT INTO comments (note_id, user_id, body, created_at)
SELECT n.id, u.id, v.body, now() - v.age::interval
FROM (VALUES
  ('Why does my fetch print a Promise instead of the data?', 'aisha@conote.test', 'fetch is asynchronous. Use await fetch(...) inside an async function, then await response.json() to get the data.', '2 days'),
  ('Why does my fetch print a Promise instead of the data?', 'bilal@conote.test', 'Also .json() is on the response, not on the promise. So you need two awaits.', '1 day 22 hours'),
  ('localStorage vs sessionStorage vs cookies', 'sara@conote.test', 'Useful, thanks. Which one are we using for the login token in our project?', '3 days'),
  ('Is Wi-Fi the same thing as the internet?', 'aisha@conote.test', 'No. Wi-Fi is just the wireless link to your router. The router connects to your ISP, and that is the internet.', '3 days'),
  ('Is Wi-Fi the same thing as the internet?', 'sara@conote.test', 'You can have Wi-Fi with no internet, for example when the ISP line is down.', '2 days 20 hours'),
  ('Permutations vs combinations', 'mariam@conote.test', 'The president and secretary example finally made this click.', '4 days 20 hours'),
  ('Adjacency matrix or adjacency list for Dijkstra?', 'bilal@conote.test', 'The answer is the same either way. Only the speed differs. Lists are faster on sparse graphs.', '6 hours'),
  ('Induction base case when the statement starts at n = 4', 'bilal@conote.test', 'Use the first value where it is true as your base case, here n = 5. In the step, assume it for k of at least 5 and prove it for k + 1.', '1 day 8 hours'),
  ('Induction base case when the statement starts at n = 4', 'sara@conote.test', 'Same here. Our teacher said the base case is always the first value in the claim.', '1 day 5 hours'),
  ('Element vs subset: the notation mix-up', 'hamza@conote.test', 'This is the one I lose marks on every time. Thanks.', '4 hours')
) v(title, email, body, age)
JOIN notes n ON n.title = v.title
JOIN users u ON u.email = v.email
WHERE NOT EXISTS (SELECT 1 FROM comments m WHERE m.note_id = n.id AND m.body = v.body);

INSERT INTO comments (note_id, user_id, parent_id, body, created_at)
SELECT p.note_id, u.id, p.id, v.body, now() - v.age::interval
FROM (VALUES
  ('fetch is asynchronous. Use await fetch(...) inside an async function, then await response.json() to get the data.', 'mariam@conote.test', 'That fixed it, thank you.', '1 day 20 hours'),
  ('Which one are we using for the login token in our project?', 'hamza@conote.test', 'localStorage for now. Moving it to a cookie would be safer.', '2 days 22 hours')
) v(parent_body, email, body, age)
JOIN comments p ON p.body = v.parent_body
JOIN users u ON u.email = v.email
WHERE NOT EXISTS (SELECT 1 FROM comments m WHERE m.parent_id = p.id AND m.body = v.body);

INSERT INTO votes (user_id, note_id, value)
SELECT u.id, n.id, CASE WHEN abs(hashtext(u.email || n.title)) % 9 = 0 THEN -1 ELSE 1 END
FROM users u CROSS JOIN notes n
WHERE u.email LIKE '%@conote.test' AND u.id <> n.user_id
  AND abs(hashtext(n.title || u.email)) % 5 <> 0
ON CONFLICT DO NOTHING;

UPDATE spaces SET code = 'CONOTE01'
WHERE name = 'Web Engineering' AND code <> 'CONOTE01' AND user_id = (SELECT id FROM users WHERE email = 'aisha@conote.test');

INSERT INTO space_members (space_id, user_id)
SELECT s.id, u.id FROM spaces s JOIN users a ON a.id = s.user_id AND a.email = 'aisha@conote.test', users u
WHERE s.name = 'Web Engineering' AND u.email = 'bilal@conote.test'
ON CONFLICT DO NOTHING;

INSERT INTO entries (thread_id, body, user_id, created_at)
SELECT t.id, 'Added our REST notes from the lecture. Add yours below.', u.id, now() - interval '1 hour'
FROM threads t JOIN spaces s ON s.id = t.space_id JOIN users a ON a.id = s.user_id AND a.email = 'aisha@conote.test', users u
WHERE s.name = 'Web Engineering' AND t.name = 'General' AND u.email = 'bilal@conote.test'
AND NOT EXISTS (SELECT 1 FROM entries e WHERE e.body LIKE 'Added our REST notes%');
