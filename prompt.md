PROJECT TITLE: QUOTE GENERATOR WITH HISTORY

You are an expert full-stack Python developer, UI/UX designer, database engineer, and software tester.

Your task is to build a complete, professional, fully functional Quote Generator with History web application.

IMPORTANT:
Build the entire project, not just a demo.
Create all required folders and files.
Write complete working code.
Do not leave TODO comments or incomplete functions.
Do not ask me to write code manually.
Run and test the application before completing the project.

==================================================
1. PROJECT OVERVIEW
==================================================

1. Create a web application called Quote Generator with History.
2. The application must generate random inspirational quotes.
3. Fetch quotes from an external API.
4. Use the DummyJSON random quotes API.
5. API URL: https://dummyjson.com/quotes/random
6. The frontend must communicate only with the Flask backend.
7. The Flask backend must communicate with the external API.
8. Save every successfully fetched unique quote in SQLite.
9. Display the latest generated quote.
10. Display the last 10 saved quotes.
11. Prevent duplicate quotes from being saved.
12. Handle API errors without crashing the application.
13. Make the application responsive on all screen sizes.

==================================================
2. TECHNOLOGY STACK
==================================================

14. Use Python as the backend programming language.
15. Use Flask as the backend framework.
16. Use SQLite as the database.
17. Use HTML5 for page structure.
18. Use CSS3 for styling.
19. Use JavaScript for frontend interactions.
20. Use the Python requests library for API calls.
21. Use Jinja2 templates for rendering HTML.
22. Use Bootstrap 5 optionally for responsive components.
23. Use Font Awesome or Lucide icons.
24. Do not use React or other unnecessary frameworks.
25. Keep the project beginner-friendly and easy to understand.

==================================================
3. PROJECT FOLDER STRUCTURE
==================================================

26. Create a project folder named quote-generator-history.
27. Create app.py in the root directory.
28. Create requirements.txt.
29. Create README.md.
30. Create .gitignore.
31. Create a database folder.
32. Store the SQLite database inside the database folder.
33. Create a templates folder.
34. Create index.html inside templates.
35. Create a static folder.
36. Create a css folder inside static.
37. Create style.css inside static/css.
38. Create a js folder inside static.
39. Create script.js inside static/js.
40. Create a screenshots folder for project screenshots.

Expected structure:

quote-generator-history/
    app.py
    requirements.txt
    README.md
    .gitignore
    database/
        quotes.db
    templates/
        index.html
    static/
        css/
            style.css
        js/
            script.js
    screenshots/
        screenshot.png

==================================================
4. FLASK BACKEND DEVELOPMENT
==================================================

41. Create a Flask application in app.py.
42. Import Flask and the required modules.
43. Import sqlite3.
44. Import requests.
45. Import datetime.
46. Import os.
47. Configure the Flask application.
48. Use a proper database path.
49. Create a database initialization function.
50. Create the database directory automatically if missing.
51. Create the SQLite database automatically if missing.
52. Create a table named quotes.
53. The table must contain an id column.
54. The table must contain a quote_text column.
55. The table must contain an author column.
56. The table must contain a fetched_at column.
57. Make id an INTEGER PRIMARY KEY AUTOINCREMENT.
58. Make quote_text a TEXT NOT NULL field.
59. Make author a TEXT NOT NULL field.
60. Make fetched_at a TEXT NOT NULL field.
61. Add a UNIQUE constraint on quote_text.
62. Ensure the database is initialized when the application starts.

==================================================
5. EXTERNAL QUOTE API INTEGRATION
==================================================

63. Use the DummyJSON random quotes API.
64. API endpoint: https://dummyjson.com/quotes/random
65. Use Python requests in the Flask backend.
66. Do not fetch the API directly from JavaScript.
67. Create a function named fetch_random_quote().
68. Send an HTTP GET request.
69. Set a timeout of 10 seconds.
70. Check the HTTP response status.
71. Parse the JSON response.
72. Extract the quote text.
73. Extract the quote author.
74. Validate that the quote text exists.
75. Validate that the author exists.
76. Handle connection errors.
77. Handle timeout errors.
78. Handle HTTP errors.
79. Handle invalid JSON responses.
80. Handle unexpected API response formats.
81. Return a clear error message when the API fails.
82. Never display a Python traceback to the user.
83. Never allow an API failure to crash the Flask application.

==================================================
6. SAVE QUOTES IN SQLITE
==================================================

84. Create a function named save_quote().
85. Pass quote text and author to the function.
86. Generate the current timestamp.
87. Format the timestamp clearly.
88. Connect to SQLite safely.
89. Use parameterized SQL queries.
90. Insert the quote into the quotes table.
91. Do not insert a quote if its text already exists.
92. Use INSERT OR IGNORE or an equivalent safe approach.
93. Check whether the quote was actually inserted.
94. Close database connections properly.
95. Prevent duplicate records.
96. Keep the existing quote history unchanged when a duplicate is fetched.
97. Preserve all saved records after application restarts.

==================================================
7. FLASK ROUTES
==================================================

98. Create the main route GET /.
99. Display the main application page.
100. Load the last 10 quotes from SQLite.
101. Display saved quotes in reverse chronological order.
102. Create a route GET /generate.
103. Fetch a random quote from the external API.
104. Save the quote if it is unique.
105. Return the quote and author as JSON.
106. Return an appropriate error response if fetching fails.
107. Create a route GET /history.
108. Return the last 10 quotes in JSON format.
109. Create a route POST /clear-history only if appropriate.
110. If implemented, ask for confirmation before clearing history.
111. Do not make clearing history necessary for the core task.
112. Make all routes work correctly.

==================================================
8. FRONTEND DESIGN
==================================================

113. Create a beautiful modern user interface.
114. Use a clean and professional layout.
115. Use a light background with subtle gradients.
116. Use a centered main content container.
117. Add a professional application heading.
118. Add a short subtitle.
119. Add a decorative quote icon.
120. Create a main quote display card.
121. Display the generated quote in large readable text.
122. Display the author's name below the quote.
123. Add a Generate New Quote button.
124. Add a Refresh icon to the generate button.
125. Add a History section below the main quote.
126. Display the last 10 quotes.
127. Display each quote in a separate card.
128. Display the author for each quote.
129. Display the fetched date and time.
130. Use rounded corners.
131. Use subtle shadows.
132. Use smooth transitions.
133. Add proper spacing and alignment.
134. Use attractive typography.
135. Make the application look professional.
136. Avoid excessive animations.
137. Ensure text is easy to read.

==================================================
9. JAVASCRIPT FUNCTIONALITY
==================================================

138. Create script.js.
139. Add a function named generateQuote().
140. Call the Flask /generate endpoint.
141. Use the Fetch API.
142. Display a loading indicator while fetching.
143. Disable the generate button during the request.
144. Re-enable the button after the request finishes.
145. Display the returned quote.
146. Display the returned author.
147. Update the quote history after a successful request.
148. Handle unsuccessful HTTP responses.
149. Display a friendly error message.
150. Do not display raw technical errors.
151. Avoid refreshing the entire page unnecessarily.
152. Add proper JavaScript error handling.
153. Prevent repeated accidental requests while loading.

==================================================
10. QUOTE HISTORY
==================================================

154. Create a dedicated history section.
155. Display a maximum of 10 recent quotes.
156. Show the newest quote first.
157. Display quote text.
158. Display author name.
159. Display fetched timestamp.
160. Keep history synchronized with SQLite.
161. Reload history from the database when the page opens.
162. Update history after a new unique quote is generated.
163. Do not display duplicate records.
164. Show a friendly empty-history message if there are no records.
165. Keep history persistent after restarting Flask.

==================================================
11. ERROR HANDLING
==================================================

166. Handle external API unavailability.
167. Handle internet connection problems.
168. Handle request timeouts.
169. Handle invalid API responses.
170. Handle SQLite database errors.
171. Handle unexpected server errors.
172. Display friendly messages in the frontend.
173. Do not show a blank page when an error occurs.
174. Keep the history section accessible during API failures.
175. Preserve previously saved quotes when API requests fail.
176. Do not insert empty quotes.
177. Do not insert invalid author information.
178. Log technical errors in the backend for debugging.

==================================================
12. ADDITIONAL USER EXPERIENCE
==================================================

179. Add a copy quote button.
180. Allow users to copy the quote and author.
181. Show a small copied-successfully message.
182. Add a loading animation.
183. Add a beautiful empty-history illustration or icon.
184. Add a footer.
185. Include the project name in the footer.
186. Add a simple About section.
187. Add a responsive mobile navigation if necessary.
188. Ensure buttons have hover effects.
189. Ensure buttons are keyboard accessible.
190. Use semantic HTML elements.
191. Ensure good color contrast.

==================================================
13. RESPONSIVE DESIGN
==================================================

192. Support desktop screens.
193. Support laptop screens.
194. Support tablets.
195. Support mobile phones.
196. Use CSS media queries.
197. Make quote cards fit smaller screens.
198. Prevent horizontal scrolling.
199. Keep buttons easy to tap on mobile.
200. Make font sizes responsive.
201. Ensure the layout remains clean on all devices.

==================================================
14. SECURITY AND CODE QUALITY
==================================================

202. Use parameterized SQL queries.
203. Do not concatenate user input into SQL statements.
204. Validate API response data.
205. Handle exceptions properly.
206. Keep the code organized.
207. Use meaningful function names.
208. Add comments for important sections.
209. Avoid unnecessary dependencies.
210. Avoid hardcoded absolute file paths.
211. Use relative paths based on the application directory.
212. Keep sensitive configuration out of GitHub.
213. Add database files to .gitignore if appropriate.
214. Ensure the database is created automatically when the app runs.

==================================================
15. REQUIREMENTS FILE
==================================================

215. Create requirements.txt.
216. Include Flask.
217. Include requests.
218. Include any other required Python dependencies.
219. Do not include unnecessary packages.
220. Ensure dependencies can be installed using pip.

==================================================
16. README DOCUMENTATION
==================================================

221. Create a professional README.md.
222. Add the project title.
223. Add a project description.
224. Explain the main features.
225. Explain the technology stack.
226. Show the complete folder structure.
227. Explain Python installation requirements.
228. Explain how to create a virtual environment.
229. Explain how to activate the virtual environment on Windows.
230. Explain how to install dependencies.
231. Provide the command pip install -r requirements.txt.
232. Explain how to run the Flask application.
233. Provide the command python app.py.
234. Mention the local application URL.
235. Explain the external API used.
236. Explain the SQLite database.
237. Explain duplicate prevention.
238. Explain API failure handling.
239. Explain how quote history works.
240. Add a testing section.
241. Add a screenshot section.
242. Add a GitHub submission section.
243. Make the README beginner-friendly.
244. Do not leave incorrect or placeholder instructions.

==================================================
17. TESTING REQUIREMENTS
==================================================

245. Run the Flask application.
246. Confirm that the homepage loads successfully.
247. Confirm that the Generate Quote button works.
248. Confirm that a quote is fetched from the API.
249. Confirm that the quote is saved in SQLite.
250. Confirm that the author is saved correctly.
251. Confirm that the timestamp is saved correctly.
252. Confirm that the latest 10 quotes are displayed.
253. Generate multiple quotes and inspect the database.
254. Confirm that duplicate quotes are not inserted.
255. Stop the Flask application.
256. Restart the Flask application.
257. Confirm that the previous history is still available.
258. Simulate an API failure.
259. Confirm that a friendly error message appears.
260. Confirm that existing history remains available after an API failure.
261. Confirm that the page does not crash.
262. Check browser console errors.
263. Check Flask terminal errors.
264. Fix all issues found during testing.

==================================================
18. GITHUB SUBMISSION
==================================================

265. Prepare the complete project for GitHub.
266. Create a proper .gitignore file.
267. Exclude the virtual environment.
268. Exclude Python cache files.
269. Exclude unnecessary temporary files.
270. Do not commit personal credentials.
271. Keep the README.md in the repository.
272. Keep the source code in the repository.
273. Include a project screenshot.
274. Use clean and meaningful filenames.
275. Make the project ready for a public GitHub repository.
276. If GitHub CLI is available, help create the repository.
277. Otherwise, explain how to create a public repository manually.
278. Use the repository name quote-generator-history.
279. Provide the Git commands needed to push the project.
280. Do not claim that the project has been uploaded unless the push succeeds.

==================================================
19. FINAL QUALITY CHECK
==================================================

281. Verify the backend works correctly.
282. Verify the frontend works correctly.
283. Verify API integration works correctly.
284. Verify SQLite storage works correctly.
285. Verify duplicate prevention works correctly.
286. Verify history persistence works correctly.
287. Verify API failure handling works correctly.
288. Verify the responsive layout.
289. Verify all required files exist.
290. Verify README instructions are correct.
291. Fix all detected bugs.
292. Ensure the project meets every task requirement.

==================================================
20. FINAL OUTPUT
==================================================

293. Show the completed project folder structure.
294. Explain the features implemented.
295. Explain how to install the dependencies.
296. Explain how to start the application.
297. Provide the local URL.
298. Explain how to test quote generation.
299. Explain where the SQLite database is stored.
300. Explain how duplicate prevention works.
301. Explain how API failures are handled.
302. Explain how to take a project screenshot.
303. Provide the GitHub upload commands.
304. Clearly mention any tests that could not be completed.
305. Do not claim anything was tested unless it was actually tested.

FINAL INSTRUCTION:

Build the complete Quote Generator with History project now.

Prioritize functional correctness, clean code, professional design, beginner-friendly documentation, and successful testing.

Do not stop after creating the folder structure.
Do not provide only sample code.
Create every required file with complete working code.
Run the application and fix errors before declaring it complete.
Make sure all three critical requirements are satisfied:

1. Quote history must survive application restarts.
2. API failures must show a friendly message instead of an error page.
3. Duplicate quotes must never be saved twice.

The final project must be ready for my Task 4 internship submission and public GitHub upload.