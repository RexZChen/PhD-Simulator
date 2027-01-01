// Old logs and mail retain their original English lookup keys. New copy
// shares those Chinese translations, including later wording fixes.
const careerTerms = {
  "Research intern · publishing lab":
    "Research internship at a lab that publishes",
  "Twelve weeks on a problem close to your dissertation. A staff scientist has already agreed to read a draft. In writing.":
    "Twelve weeks on a problem adjacent to your thesis, with a mentor who will read your draft.",
  "Software engineering intern · big tech":
    "Software engineering at a big company",
  "Ship a feature. Get paged about the feature. Get a hoodie in the size they had left.":
    "Ship a feature to production. Ownership from day one, and a hoodie in a size you did not choose.",
  "Machine learning engineer intern":
    "Applied ML / MLE",
  "Read three papers, then explain to a product manager why the fastest model came in third.":
    "Halfway between the two. You will ship something and also read three papers about it.",
  "National lab summer associate":
    "National laboratory summer associate",
  "You recognize the project description. It's basically chapter three with a federal travel policy.":
    "The project is the closest thing on this board to your thesis chapter, by some distance.",
  "Software intern · early-stage startup":
    "A startup that has heard of you",
  "There are four engineers. By lunch you'll have all four of their jobs.":
    "Four engineers, one problem, no process. You will touch everything and own none of it.",
  "Quant research intern · trading firm":
    "Quantitative research at a trading firm",
  "Two rounds of timed mental math. Then a summer finding mistakes worth more than your stipend.":
    "A dataset, a desk, and a question nobody has written down. Two rounds are mental arithmetic under a clock.",
  "Teach Intro to Programming this summer":
    "Summer instructor, introductory programming",
  "Nine students, your own section, and a window you can open without filing a work order.":
    "Nine students, one whiteboard, one room with a window that opens.",
  "“And {venue}? We submit in July. Are you going to put unpublished results on a company laptop? Want to run that by their legal team?”":
    "“And {venue}? The deadline is the second week of July. You want to write that on a laptop somebody else owns, in a building where the wifi logs everything?”",
  "“I've had you down for {venue} since March. It's due in July. When were you going to tell me you're out all July?”":
    "“{venue} is in July. I have been building our submission plan around you since March. When were you going to mention that the plan had a hole in it?”",
  "“{venue} closes on the fourteenth. I checked your onboarding schedule. You're in ‘Living Our Values’ until five.”":
    "“Look at the calendar. {venue} closes on the fourteenth. You will be in a session about the values.”",
  "“Who's writing the July rebuttal for {project}? I can't even tell which column in your spreadsheet is the one we put in the paper.”":
    "“What about {project}? The rebuttal window is July. I am not writing it, and nobody else in this lab is going to write it, because they are your numbers and only you know which ones are load-bearing.”",
  "“The reviews for {project} come out during your internship. Are you going to argue with Reviewer 2 from the back of a bus to a team-building ropes course?”":
    "“{project} comes back from review while you are gone. You want to be answering Reviewer 2 over a corporate VPN, at eleven at night, on the one week they schedule the intern social.”",
  "“Sure, the camera-ready for {project} takes four hours. How many hours does your manager give you for another employer's deadlines?”":
    "“The camera-ready for {project} is due while you are gone. It is four hours of work. It is four hours you will not have, because your calendar will belong to somebody else.”",
  "“I've owed you comments on {project} since April. If I don't see you every Tuesday, we'll both find out in September that I still owe you comments.”":
    "“The draft of {project} has been with me since April and I have been feeling guilty about it every week. If you leave, that guilt goes away, and it turns into your problem in September. I would rather it stayed my problem.”",
  "“Send me {project} before you go. I have six papers in a folder called Almost There. One of the first authors just got tenure.”":
    "“You owe me {project}. Not in a debt way. In a — it is nearly there, and nearly there is where papers go to die.”",
  "“I put {venue} on the summer calendar. Apparently I should've sent a meeting invite to the first author.”":
    "“There is a {venue} deadline this summer. I had it in my head that this was the summer we finally got that one out. Apparently only one of us had that in their head.”",
  "“{venue} is due this summer. Three months with no teaching, no classes and no committee meetings. You'd trade that for a daily stand-up?”":
    "“{venue} closes in the summer. Three uninterrupted months, no teaching, no classes, no committee. That window comes once a year and you are proposing to spend it in an open-plan office.”",
  "“Your {milestone} is in August. You'll prep after work? Last year's intern got through one slide. It was the title slide.”":
    "“Your {milestone} is in August. You are going to prepare for it in the evenings, after eight hours of somebody else’s priorities. People tell me they will. I have watched them not.”",
  "“Summer's when I get my students back from the department. I get three months. Now you want to give those to somebody else?”":
    "“The summer is when we make progress. It is the only three months without teaching, without classes, without the department wanting something. And you want to spend it somewhere else.”",
  "“Four students of mine did internships. Two came back and never really picked up their projects again. I didn't guess the right two.”":
    "“I am not going to say no. I am going to say that I have had four students do this, and two of them never came back to the work in quite the same way, and I do not know in advance which two you are.”",
  "“I'm worried about momentum.” You ask which deadline is at risk. Your advisor checks the date on a wall calendar from last year.":
    "“It’s momentum, mostly. You have momentum right now.” You ask what momentum means in deliverables. They look at the window.",
  "“Is this about money?” This from the person who signs your timesheet.":
    "“Is it the money?” — asked in a tone that makes it impossible to say yes.",
  "“Go. I did two of those. You know how I got my first job? The second one.”":
    "“Go. Obviously go. I did two of them and one of them is the reason I have a job.”",
  "“Take it. Find out what they're stuck on. That's about the only thing you can bring back without violating your NDA.”":
    "“Take it. Ask them what they think is hard — that is the only thing worth bringing back. Everything else is under NDA anyway.”",
  "“Keep a list of the problems everyone mentions and nobody's staffed to solve. That's your next three papers.”":
    "“Yes. And do the thing nobody does: keep a file of every problem they mention that they are not working on. That file is your next three papers.”",
  "“Twelve weeks as the least experienced person in the room is worth two of my seminars. Please leave that off the course evaluations.”":
    "“Good. Twelve weeks of being the least experienced person in a room is worth two of my seminars and I am aware of how that sounds.”",
  "“Get {condition} out the door before you go and your summer is yours.”":
    "“Fine. Get {condition} out the door before you leave and I will stop having opinions about your summer.”",
  "“Send me three lines every other Friday. Anything that tells me you remember your university password.”":
    "“Go. One condition: a message every second Friday. Not a report. Three lines. I want to know you still work here.”",
  "“Bring me back an idea, a collaborator, a problem they've given up on. Leave their code there. I don't have a line item for attorneys.”":
    "“Go, and come back with something I can use. Not their code — I know you cannot bring their code. An idea. A person. A problem they have given up on.”",
  "“No. I pay you for twelve months. Your appointment says you work twelve months.” You've read the letter. It's remarkably quiet about that.":
    "“No. I fund you twelve months a year and I expect twelve months of work. That is what the appointment says.” It is not what the appointment says. You have read the appointment.",
  "“Go ahead. I can't promise I'll get to your paper this fall. I'm just telling you what my calendar looks like.” You didn't realize calendars could retaliate.":
    "“If you go, I will not be able to prioritise your paper in the autumn. That is not a threat, it is a description of my calendar.” It is both, and you both know which part.",
  "“Go, then. Just remember this conversation when you ask me in October why the paper's stuck.”":
    "“Then go. But do not come to me in October and ask why the project stalled.”",
  "Show how you'll cover deadlines":
    "Bring a written plan for the summer",
  "A clear, convincing plan helps. Writing and communication count.":
    "Writing and communication, against every objection they actually made.",
  "You send a one-page schedule. Submission dates, who's on call, when you'll be online, and what you'll finish in September. You even remembered the time zones.":
    "You do not argue. You send one page: the deadline with a date beside it, who covers what, which weeks you are reachable, and what lands in September. It is impossible to answer with a feeling.",
  "Your advisor reads it twice. “Okay. I can see how this could work.”":
    "They read it twice. “Alright. This is a plan.” The objection was real and you answered the real objection, which is rarer than either of you expected.",
  "“I don't disagree with anything on here.” Your advisor hands it back. The answer hasn't changed.":
    "They skim it. “I don’t disagree with any of this.” Nothing moves. A plan is only as good as the willingness to be moved by one.",
  "Compare the pay with your stipend":
    "Say the number out loud",
  "A sympathetic advisor may budge. A bad reaction makes the next meeting harder.":
    "The move nobody makes. Works on someone who cares; lands badly on someone who does not.",
  "“They pay ${salary} a month. My stipend is ${stipend}. You asked what I liked about the position.”":
    "“It is {salary} a month. My stipend is {stipend}. I am not telling you this to win an argument. I am telling you because you asked why and that is why.”",
  "“Oh.” Your advisor does the subtraction. “Okay. We should talk about your summer funding, too.”":
    "Something changes in the room. “…Right.” A long pause. “Yes. Go. And come and see me about the summer funding situation in September, because that is my problem, not yours.”",
  "“We all made that trade.” Your advisor did, in 1998. So did the person who bought your apartment building.":
    "“We all made that trade.” They did. It was 1998 and rent was different, and neither of you is going to say that.",
  "Name-drop your internship mentor":
    "Tell them who the mentor is",
  "A senior mentor helps, especially if you're good at making introductions.":
    "Networking. Turns your leaving into their acquisition.",
  "“I'd be working with {mentor}. You assigned us their group's paper my first semester.”":
    "“The manager is {mentor}. They ran the group that wrote the paper you assigned me in my first year.”",
  "“Wait. You'd be working with them?” Your advisor sits up. You've just become a potential introduction.":
    "You watch them recalculate in real time. “Oh. Well. That is different.” It is not different. It is the same twelve weeks. But it is different.",
  "“Never heard of them.” Your advisor spells the name correctly on the first try.":
    "“I do not know them.” Said in a way that closes the subject and files the name away for later.",
  "Ask a labmate who did an internship":
    "Ask someone in the lab who went",
  "Find out how much research time they actually lost.":
    "Costs nothing. Tells you whether the objection is about the work.",
  "You find {labmate}, who interned two summers ago. “How far behind did you get? And was our advisor still mad in September?”":
    "You find {labmate}, who interned two summers ago, and ask the only question that matters: what did it actually cost?",
  "Accept the internship anyway":
    "Go anyway",
  "You get the job. Pushing past a hard no can cost you a good letter.":
    "Always available. Always works. Never free.",
  "“I've decided to take the internship.” You delete the next three sentences. Any of them could turn into another meeting.":
    "“I have thought about it. I am going to take it.” You do not add a reason. A reason invites a negotiation about the reason.",
  "Decline the offer and stay in the lab":
    "Turn the offer down",
  "Your advisor will be relieved. There goes the summer paycheck.":
    "The common answer, and not a failure of nerve.",
  "Four sentences to turn it down. You wrote two paragraphs about why, then realized who you were trying to convince.":
    "You write the hardest email of the year and it is four sentences long. You delete the version with the explanation in it, because the explanation was for you.",
  "“I hate that they were right. I spent all fall figuring out what I'd been doing in May. Still glad I went.”":
    "“Honestly? They were right. I lost the thread on my project and it took until January to find it again. Worth it anyway. Both things are true.”",
  "“Mine gave me the same speech. I did miss a submission cycle. I'd take the job again.”":
    "“Mine said the same and mine meant it. The summer cost me a paper cycle. I would still go.”",
  "“Word for word what I got. I went. We submitted in November, exactly when we were going to anyway.”":
    "“They said the exact same sentence to me. Word for word. I went. Nothing happened. The paper came out in November like it was always going to.”",
  "“They were mad for a month. I was gone for three. Came back with a job offer. Pretty good summer.”":
    "“It was never about the deadline. It was about the twelve weeks. I went, they sulked for a month, and then it was over and I had a job offer.”",
  "You hand over the workshop paper. “This is good.” Your advisor reads the abstract again. “This is good.” That's as close as you'll get to “I was wrong.”":
    "You put the workshop paper on the table. They read the abstract standing up. “This is good.” A pause you could park a car in. “This is good.” They are never going to say the other sentence and you have stopped needing them to.",
  "“Good summer?” “Yeah.” “Good.” For a week you keep checking your inbox for the rest of that conversation.":
    "“Good summer?” “Yeah.” “Good.” And that is it — that is genuinely it — and you spend the following week waiting for a bill that never arrives.",
  "Your advisor reads the workshop paper for eleven silent minutes. “Well. That was a good use of the summer.” You're going to live off that for a year.":
    "You put the workshop paper on the table. They read it properly, which takes eleven minutes of silence. “Right.” Then, with visible effort: “That was a good use of the summer.” You will replay that sentence for a year.",
  "“Good summer?” “Yeah.” “Good. So we're still on page five.” You open the draft. Last modified in May.":
    "“How was it?” “Good.” “Good.” And then, not cruelly — in the flat voice of somebody doing arithmetic — “So we’re where we were in May.” It is true. That is the entire problem with it.",
  "Three weeks back and your advisor still hasn't asked. Today you pass in the hallway. “Learn anything?” “Yeah.” “Good.” You're on speaking terms again.":
    "They do not ask. Three weeks go by and they do not ask. Then, in a corridor, without breaking stride: “Did you learn anything?” You say yes. They say “Good,” and keep walking. That was the thaw.",
  "Everybody was lovely. Nobody mentioned a return offer. At six on your last Friday, your badge stopped working while you were still inside.":
    "Nobody at the company said anything unkind, because companies do not. There was simply no return offer and no mention of one, and on the last Friday your badge stopped working at 6 p.m. while you were still at your desk.",
  "CPT paperwork goes through your university. Allow three weeks and one signature from someone out until the 14th. In this game, each month of CPT comes out of a twelve-month work allowance. Check your school's international office for the actual rules.":
    "Curricular Practical Training: authorised through the university, one form, three weeks, and a signature from a person who is on leave until the fourteenth. Twelve months of it total, ever, and every month you use is a month you cannot use after you graduate.",
  "Find a job. Congratulate your old roommate on theirs.":
    "The professional network, and the word professional is load-bearing.",
  "Your entire graduating class is humbled and excited. Two of them just bought houses.":
    "A feed of people you went to undergrad with announcing that they are humbled and excited.",
  "No new matches. Someone you met at orientation has posted a twelve-slide guide to handling rejection.":
    "Nothing new that fits. Someone you met once has posted a carousel about resilience.",
  "Upload your résumé, then enter the same information into nine boxes. Estimated time saved by autofill: negative six minutes.":
    "Four clicks, one of which uploads a résumé it then asks you to retype into nine boxes.",
  "Every faculty opening in CS. Some of these links still turn purple.":
    "One page, no styling, and the entire academic job market.",
  "Sorted by date. Last redesigned when our newest assistant professor was in preschool.":
    "HTML from 1998, sorted by posting date, and every faculty job in the field is on it.",
  "Check back in September. By October you'll be wishing you started in August.":
    "The season has not opened. In September the whole thing appears at once and then it is October.",
  "Cover letter, research plan, teaching statement, diversity statement, four letters. The next department would like those as separate PDFs.":
    "A cover letter, research statement, teaching statement, diversity statement, and four letters. Per application.",
  "Apply for a postdoc. Have your high school graduation date handy.":
    "University HR software. It will ask for your high school.",
  "If you have an account at another university, you'll recognize the software. It won't recognize you.":
    "A portal per institution, each one a different vintage of the same underlying product.",
  "Nothing posted. Postdocs open when a PI gets funded. Refresh after the next panel meeting.":
    "Nothing posted. Postdoc hiring happens when a grant lands, which is not a season.",
  "Send a quick application":
    "One-click apply",
  "Spend the least energy. Your résumé goes straight into the big pile.":
    "The button exists. So does the pile it lands in.",
  "Send the standard package":
    "A normal application",
  "Your usual materials, with the right department in the first paragraph.":
    "The letter names the department correctly.",
  "Tailor this application":
    "Tailored, properly",
  "Read up on the team and explain why you'd fit. Costs more energy and helps at screening.":
    "You read three of their papers and it shows, to the one person who checks.",
  "Are you legally authorized to work in the United States?":
    "Are you legally authorised to work in the United States?",
  "Dear Applicant, we're unable to sponsor a visa for this position. Thank you for your interest. The email arrives 41 minutes after you applied. According to the portal, nobody has opened your CV.":
    "Dear Applicant, thank you for your interest. Unfortunately we are unable to consider candidates who require visa sponsorship for this position. We wish you every success. — sent forty-one minutes after you pressed submit, by something that did not read the rest of it.",
  "We can't move forward because of the work authorization requirements for this role. Please do not reply to this message.":
    "Thank you for applying. After reviewing your application we have decided not to move forward. This decision was based on work authorisation requirements for the role. Please do not reply to this message.",
  "We've filled this position. You'll still see the listing for six weeks, including in tomorrow's personalized job alert.":
    "We have filled this position. The posting will remain up for six more weeks, for reasons internal to the company.",
  "Your application did not advance past the committee's first review. We received over 300 applications for one position. Your advisor calls this “useful data.”":
    "The committee has completed its first review and your application is no longer under consideration. We received over three hundred applications for one position, which we say as though it is a compliment.",
  "Thanks for visiting. We've offered the position to another candidate. Several people here asked me to say they'd love to see you again. They meant it. You wish they hadn't.":
    "It was a pleasure to host you. The search was extraordinarily strong and the committee has made an offer to another candidate. Several members asked me to say that they hope our paths cross again, and they meant it, which somehow makes it worse.",
  "We offered the job to someone else. I know every chair says it was close. We spent two hours on the last vote. I thought you should know.":
    "Thank you for visiting. We have made an offer elsewhere. I want to be clear that this was not a close call in the way that phrase is usually used — it was genuinely close, and that is not a consolation, and I am telling you anyway.",
  "The search has closed without a hire. The entire shortlist knew about the internal candidate by week two. You still had to submit original receipts for parking.":
    "The search has been closed without an appointment. — Everyone on the shortlist knew by week two that there was an internal candidate. Nobody could say so, including the people who wished they could.",
  "“Due to changes in departmental funding, this position has been canceled. Please consider applying again next year.” The department just lost the line.":
    "We regret to inform you that the position has been cancelled due to changes in departmental funding. We appreciate your interest and hope you will consider us in future cycles. — There will not be a future cycle for this line.",
  "Thirty minutes on Zoom. One interviewer has your methods section annotated. The other is trying to open your CV.":
    "A thirty-minute video call. Two people, one of whom has clearly not read the file and one of whom has read all of it.",
  "They scheduled the phone screen for 8 a.m. Eastern. Your alarm is set for 4:45 Pacific.":
    "A phone screen scheduled for 8:00 a.m. their time, which is 5:00 a.m. yours, which nobody mentions.",
  "Two days on campus. One job talk, eleven half-hour meetings, a dinner where ordering wine feels like a test, and a chalk talk with a two-minute head start before the interruptions.":
    "Two days. A job talk, eleven half-hour meetings, a dinner where the wine is a test, and a chalk talk where they interrupt on purpose.",
  "Nine meetings in eleven hours. By the ninth “Can you give me a quick overview?” you have it down to the length of the elevator ride.":
    "A campus visit. You will explain your work to nine people in eleven hours and the ninth will ask the question the first one asked.",
  "They need an answer faster than they answered your last email.":
    "An offer, with a deadline that is shorter than the time it took them to reply to your last email.",
  "A professor at another school tells your advisor how much they enjoyed your job talk. Your advisor didn't know you gave one.":
    "Someone at another department mentioned your job talk to your advisor at a seminar, warmly, as a compliment.",
  "A labmate sees the Jobs tab on your laptop. By group meeting, your advisor knows.":
    "A labmate saw the tab. They did not mean anything by it and they said something anyway.",
  "A search chair asks your advisor for a reference. That's how your advisor finds out you've been applying.":
    "A search chair emailed your advisor for a reference you had not told them they were giving.",
  "You missed three Thursday meetings in one month. Apparently “a thing came up” has a sample size limit.":
    "Three cancelled meetings in one month, all on Thursdays, all with the same non-explanation.",
  "You tell your advisor “when I move.” Too late to change it back to “if.”":
    "You said “when I move” instead of “if I move,” in a corridor, and then watched them hear it.",
  "“Why didn't you tell me? I'd have made some calls.” Your advisor makes them anyway. By Friday two departments you never applied to are asking for your CV.":
    "“Why didn’t you tell me? I would have made calls.” They are hurt, briefly, and then they are on the phone. Within a week two people you did not apply to have emailed you.",
  "“Email me your list so I know who I'm writing to.” A little chilly. Next month you're back to arguing about figure captions.":
    "“Right. Well. Send me the list so I know what I am writing for.” It is not warm. It is not a problem either, and by the following month it is simply a fact about the year.",
  "“I see.” For the next four weeks, every email ends with your advisor's full name, title, and departmental mailing address.":
    "“I see.” That is the whole response. The next four weeks are correct and cold and every email is signed with their full name.",
  "“I had to find out from somebody else?” Weekly meetings turn into every other week. Your draft sits for nineteen days. Somewhere in those nineteen days, your advisor writes your letter.":
    "“I had to hear it from someone else.” The one-on-ones become fortnightly. Your draft comes back in nineteen days. Nothing is said and everything is different, and the letter — which you will never read — is written in this mood.",
  "You tell your advisor you're applying for jobs. Ten awkward minutes now, and no more pretending you have a dentist appointment in Chicago.":
    "You tell them you are on the market. It costs a bad ten minutes and buys back something you were spending every week without noticing.",
  "Thanks for your interest. Please apply through the department website. Sent from my phone.":
    "Thank you for your interest in our lab. Please apply through the official portal. — Sent from my phone",
  "Good question. We tried it. I can explain what happened on a call if you have 15 minutes. I'd rather not put it in writing.":
    "Good question. We tried that; it fails for a reason I will not put in an email. Happy to do a 15-minute call if you like.",
  "Interesting. One of my students is working on something close to this. Apply and I'll look for your file.":
    "Interesting — that is close to what a student here is looking at. Please apply; I will look for your file.",
  "Sure. I've cc'd {student}, who very kindly volunteered. This is how they find out.":
    "Sure — cc’ing {student}, who has kindly agreed. (They did not agree; they will reply anyway.)",
  "The students are swamped right now. If you're admitted, there's a student panel at the visit weekend.":
    "Our students are very busy this term. Please apply through the portal; visit days include student panels.",
  "I'll know more when the grant decisions come in February. Apply and we'll see.":
    "It depends on grants I will hear about in February. Apply and we will see.",
  "Hype them up":
    "Genuine admiration",
  "Send a supportive reply":
    "Say something kind",
  "oof. want to sit somewhere and talk about literally anything else?":
    "that sounds genuinely rough. i am around if you want to not talk about it in person somewhere.",
  "fwiw you’re being a lot harder on yourself than anybody here would be":
    "for what it is worth, i think you are doing better than you think you are. from out here it looks fine.",
  "this was me last spring. it got better. happy to sit with you through the part where it sucks.":
    "this happened to me in the spring. it passed. that is not advice, it is just information.",
  "“thanks. needed that.”":
    "“thanks. genuinely.”",
  "A heart pops up under your message. You let it be enough.":
    "They react with a heart and say nothing, which is the correct amount.",
  "“yeah. ok. thanks.” The typing dots come and go a few times.":
    "“…yeah. ok. thanks.” They are typing, then not typing, then not typing again.",
  "Offer to take a look tonight":
    "Offer to actually help",
  "send it over? i can take a look tonight. my code and i need some time apart":
    "send me the file and i will look at it tonight. i am not doing anything useful anyway.",
  "pretty sure i did this in march. give me 20 min to find the commit":
    "i had this exact error in march. give me twenty minutes and i will find what i changed.",
  "want a second set of eyes? mine still work for about another hour":
    "want me to read it? i am a bad reader but i am a fast one.",
  "You have the file in ninety seconds. They'd already drafted the email.":
    "They send it within ninety seconds. It was already attached to a draft email.",
  "“you are a lifesaver.” Forty minutes later, you send the file back with comments.":
    "“you are a lifesaver.” It takes forty minutes and you would do it again.",
  "“oh no i couldn't.” An hour later you get a link and edit access.":
    "They say no, and then an hour later they send it anyway.",
  "Crack a joke in the thread":
    "Make it worse, affectionately",
  "counterproposal: we simply inform the conference we’re on pacific time. next year.":
    "counterpoint: what if we simply did not have a deadline",
  "calling this a positive result until somebody checks the sign":
    "i am choosing to read this as a positive result",
  "Three reactions in twenty seconds. Somebody pins it to the channel.":
    "Three reactions in twenty seconds. The channel moves on, lighter.",
  "Somebody replies with a photo of the broken chair. The caption reads “tenured.”":
    "Somebody replies with a photograph of the broken chair. No context. It is perfect.",
  "Check in on them":
    "Ask them how they actually are",
  "hey, how are you holding up? like for real":
    "genuine question, not a channel question: how are you doing?",
  "third cluster rant this week. you doing ok?":
    "that is the third time you have mentioned the cluster this week. are you ok?",
  "coffee? we can go somewhere that doesn’t have a little sign asking us to descale it":
    "do you want to get a coffee that is not from the machine on four?",
  "They tell you. You spend a long time just listening.":
    "They tell you. It takes a while and it is more than you expected and you are glad you asked.",
  "“fine! why?” Six minutes later, “ok not fine.”":
    "“fine! why?” Then, six minutes later: “ok not fine.”",
  "“i'm ok. thanks for asking.” You believe the second part.":
    "“i am ok. thank you for asking.” They mean the second sentence more than the first.",
  "Slip in your own good news":
    "Mention your own result",
  "unrelated but that thing i’ve been stuck on for three weeks finally worked at 1 am":
    "unrelated but the thing i have been stuck on for three weeks finally worked at 1am",
  "minor announcement: the baseline reproduces. major announcement if you’re me.":
    "small win: the baseline reproduces. i am aware nobody else cares. i care enormously.",
  "Four reactions. A senior student wants to know how you did it. That's the one you save.":
    "Four reactions. The senior student asks a real question about it, which is the actual compliment.",
  "“nice!!” The conversation immediately returns to the printer.":
    "“nice!!” and then the channel returns to the printer.",
  "Nine minutes of silence. Then a 👍 from your advisor at Gate C17.":
    "Nobody responds for nine minutes. Then your advisor reacts with 👍, having read it from an airport.",
  "Ask how they passed the qualifier":
    "Ask how they got through the qualifier",
  "can i ask you about the prelim somewhere my entire cohort can't see it":
    "can i ask you something about the qualifier that i do not want to ask in the channel",
  "“I failed the first time.” A link arrives. The folder is called Prelim, Actually Useful.":
    "“I failed the first one. Nobody tells you that because nobody says it out loud. Here is the folder I used.” They send a folder.",
  "Ask how to narrow your proposal":
    "Ask what belongs in the proposal",
  "prelim’s over. how do i keep my proposal from turning into every project i’ve ever thought about?":
    "the qualifier is behind me. how do i stop the proposal becoming a list of every project i might ever do?",
  "“One slide on your claim. One on what's out of scope. They'll spend twenty minutes debating slide two.” They send a sample outline with three chapters crossed out.":
    "“Put the claim on one slide. Put what you will not do on the next. They will spend twenty minutes discussing the second slide. Those are twenty useful minutes.” They send an outline with three crossed-out chapters.",
  "Ask which defense questions to rehearse":
    "Ask how to handle the defense questions",
  "passed my proposal. what did your committee ask at the defense that you hadn’t practiced?":
    "the proposal passed. what should i rehearse for the defense besides explaining the results?",
  "“Know where the result breaks. My committee spent half an hour on a footnote.” You practice saying “That's outside my claim” without adding “sorry.”":
    "“Where the result stops being true. Say that before they ask. My committee spent half an hour on an assumption I had put in a footnote. It is no longer a footnote.” You practice saying “that is outside the claim” without apologizing.",
  "Ask what your advisor really means":
    "Ask how to read your advisor",
  "you've worked with them for four years. is “interesting” good or do i need to start over?":
    "you have worked with them for four years. how do i tell when they actually mean something?",
  "“Interesting means no. A week of silence means they're thinking. A paper forwarded at 2 a.m. means cancel your plans.”":
    "“When they say ‘interesting’ they mean no. When they say nothing for a week they are thinking about it. When they forward you a paper at 2am, drop everything.”",
  "Ask the question you've been sitting on":
    "Ask a question you are embarrassed by",
  "i’ve been too embarrassed to ask this for two weeks so here goes":
    "this is probably a stupid question and i have been avoiding asking it for two weeks",
  "“Oh, nobody writes that part down.” Forty minutes at the whiteboard. You take a picture for the next person.":
    "“It is not a stupid question, it is the question, and the reason you could not find the answer is that nobody writes it down.” Forty minutes at a whiteboard.",
  "Ask for job market advice":
    "Ask what happens after the PhD",
  "how bad was the job market for you? trying to get a number i can budget around":
    "do you mind if i ask what the job market was actually like for you?",
  "“Apply to more places than feels dignified. Ask for letters in August. By October everyone's writing twelve.”":
    "“It was worse than they told me and better than I feared. Apply to more places than feels dignified. Start the letters in August, not October.”",
  "Admit you're behind on the reading":
    "Compare notes, honestly",
  "be honest. how much of the reading are we actually doing":
    "be honest — how much of the reading are you actually doing",
  "“A third? I've been faking the rest since September.” You can both retire the phrase “as I recall from the appendix.”":
    "“About a third. I have been pretending otherwise since September and it is exhausting.” You both feel enormously better.",
  "Vent about the week in private":
    "Complain properly, off the record",
  "can i complain for a sec in a place that doesn’t have 47 members":
    "i need to say something unkind about this week and i need it to not be in a channel",
  "They send back a worse story and a photo of their desk at 11 p.m. By midnight you're both laughing.":
    "They match you, escalate, and then send a photograph of their desk at 11pm. You are both laughing by the end of it.",
  "Check on a quiet labmate":
    "Check whether they are alright",
  "hey, haven’t seen you around in a bit. how are you doing? no rush to reply":
    "you have been quiet for a while. no pressure, just checking you are ok.",
  "Two days later, “honestly, not great. working on it. thanks for asking.” They show up at group meeting the next week.":
    "Two days later: “thank you for asking. i am not really ok but i am dealing with it.” They come to group meeting the following week.",
  "This goes to one person. Nobody else in the lab sees it.":
    "A direct message is not a channel. Nobody else sees it, and that is the entire reason it works.",
  "Offer to check a draft before deadline":
    "Offer to help whoever is closest to a deadline",
  "anyone submitting this week? i can check a figure or a proof tonight. yes this is a real offer":
    "if anyone is up against a deadline this week and needs a second pair of eyes on a figure or a proof, I have a couple of hours. genuinely, not politely.",
  "Invite the lab out for coffee":
    "Suggest a coffee run",
  "coffee run in ten. accepting orders until i get to the elevator":
    "coffee run in ten minutes. i am going regardless, this is a courtesy notification.",
  "Three people come along. Four minutes in, someone changes the subject to rent. Somehow that's a break.":
    "Three people come. The conversation is about work for four minutes and then, mercifully, it is not.",
  "Ask how to answer a reviewer":
    "Ask the lab how they handled a reviewer like this",
  "reviewer wants a baseline with no public code. anyone ever get out of this without writing a second paper?":
    "has anyone dealt with a reviewer who wants a baseline that has no public code? asking for a paper i am currently losing to.",
  "pset tonight? 9 in the seminar room. i have leftover colloquium chips":
    "study group for the problem set? tonight, 9pm, the room that smells like 9pm. i will bring the bad snacks.",
  "Vent about the qualifier":
    "Commiserate about the qualifier",
  "does anyone have a rubric for the prelim or do we find out which personality traits they were grading afterward":
    "does anyone else feel like the qualifier is less an exam and more a personality test that nobody has published the rubric for",
  "Eleven replies, zero rubrics. At least it isn't just you.":
    "Eleven replies. Everyone feels exactly this. Nobody had said it out loud.",
  "Ask who's applying for jobs":
    "Ask who else is on the job market",
  "anyone else on the market this year? want to compare notes on which places have ever replied to an email?":
    "quietly: who else is applying this cycle? i would like to compare notes on which places actually reply to emails.",
  "Compare rent with your cohort":
    "Ask what everyone pays in rent",
  "what’s everybody paying in rent? trying to figure out if my landlord’s a crook or just using the city average":
    "possibly rude question: what is everyone paying in rent? i want to know whether i am being taken for a ride or whether this is simply the city.",
  "the prelim reading list grew by three papers since i hit print. can someone unplug it":
    "the reading list has acquired three more papers since i printed it. is it reproducing",
  "A classmate shares their notes. Seven entries just say “ask someone else.” The rest might save your weekend.":
    "Someone shares their annotated list. The annotations include “ask someone else” seven times. Still useful.",
  "practiced saying “i don’t know” without giving a five-minute talk on why i should. personal best is two minutes":
    "practiced saying “i do not know” without adding a five-minute theory of why i should know. mixed results",
  "You practice with a classmate in an empty seminar room. By round three you can say it and stop.":
    "A classmate offers to practice together. One difficult sentence gets easier in an empty seminar room.",
  "prelim done. next they want me to propose a thing nobody's done yet. feels like an escalation":
    "passed prelims. now apparently i have to propose something that does not already exist. small escalation",
  "“Pitch one question. You don't have to fix the field.” You erase two arrows from the diagram.":
    "“One question, not a field,” someone replies. You delete two arrows from the diagram. It helps.",
  "A classmate shares the slide their committee crossed out. One big X, corner to corner. You feel better about the arrows.":
    "Someone shares the slide their committee crossed out. The entire slide. You feel less alone.",
  "“Sure. What experiment would prove you wrong?” You open a blank slide.":
    "“Only if you explain which experiment could prove you wrong.” Annoyingly good advice, freely given.",
  "Ask for dissertation writing tips":
    "Compare dissertation survival notes",
  "committee approved the plan. the plan is now a folder called thesis. does anyone know how to make myself open it":
    "the committee approved the plan. the plan has now become a folder called thesis and i am afraid to open it",
  "“Start with methods. You're allowed to figure out what your dissertation's about later.”":
    "Someone suggests starting with the methods you already know. “The introduction is allowed to arrive last.”",
  "i have five chapters and the phrase “more generally” is all that’s holding them together":
    "my thesis has five chapters and one transition sentence doing the work of a suspension bridge",
  "Two classmates confess to the same thing with “in this context.” You trade outlines.":
    "Two people admit to the same bridge. You trade outlines instead of pretending the structure was inevitable.",
  "Ask about paperwork after the defense":
    "Compare the paperwork after passing",
  "passed my defense. currently failing the margin check":
    "defense passed. the remaining antagonist appears to be a PDF with the wrong margins",
  "Someone posts the formatting checklist they found one rejection too late. You pin it.":
    "Someone sends the format checklist they wish they had read. You pin it. This is what the channel is for.",
  "my committee calls me doctor. the submission portal calls me missing required field":
    "the committee says doctor. the upload portal says required field missing. negotiating between institutions",
  "“Copy the title off your signed form. Even the punctuation.” You get your afternoon back.":
    "“Use the title on the signed form, character for character.” A tiny piece of institutional folklore saves an afternoon.",
  "A grad replies from three time zones away. “Download the receipt. Trust me.”":
    "A graduate replies from their new city: “Keep a copy of the final receipt.” They stay in the channel for a reason.",
  "You each cut one claim. Turns out “to our knowledge” can only do so much.":
    "You each cut one claim and rescue one question. The proposals get smaller and more defensible.",
  "mock defense? ten minutes each. please ask me whatever seems way too obvious to ask":
    "practice talk? ten minutes each. ask the obvious question i have become unable to see",
  "They ask why your comparison is fair. Your first answer is awful. That's what practice is for.":
    "They ask why the baseline is fair. You answer it badly here, then work out how to answer it in the room.",
  "at this rate i’ll get the reviews back before i get a GPU":
    "the queue estimate is now longer than the conference review period. impressive commitment to uncertainty",
  "Someone has a smaller GPU free overnight. You lower the batch size and quietly delete the word “essential.”":
    "Someone offers a smaller GPU overnight. The model will fit if you stop pretending batch size is a principle.",
  "cluster status page says operational. would love to have that kind of confidence":
    "the cluster status page says operational. would love to meet the optimist who maintains it",
  "The admin reacts with a tired face. You say thanks. The page still says operational.":
    "The admin reacts with a tired face. You send a thank-you. The status page remains aspirational.",
  "leaving the building for caffeine. if you’ve been staring at the same line since lunch this is your sign":
    "leaving the building for something served in a cup. anyone who has been staring at the same line since lunch may join",
  "Your officemate has a dog. You've shared a desk for eight months and this is the first photo you've seen. You ask for six more.":
    "You learn someone has a dog. You have shared an office for eight months. The dog is excellent.",
  "coffee? tea? ten minutes near a window? no slides required":
    "coffee, tea, or just walking somewhere with windows. ten minutes. no slides",
  "You spend ten minutes outside and solve absolutely nothing. Everyone votes to do it again.":
    "Nobody solves anything. Two people laugh. It still counts as a good use of the afternoon.",
  "Compare rent · feel less alone, possibly worse off":
    "Compare rent · solidarity, some unwelcome perspective",
  "The method gives the wrong answer":
    "The method does not work",
  "The code runs. The numbers make no sense.":
    "It runs. The numbers are wrong and you do not know why.",
  "You can't explain what's new":
    "You cannot say what the contribution is",
  "Three paragraphs in, you're still introducing the introduction.":
    "Three paragraphs in and it is still setup.",
  "You can't find the bug":
    "Something is broken and it is not the obvious thing",
  "Eleven hours in. It computed the wrong answer faster this time.":
    "Eleven hours. It is not the obvious thing.",
  "Too much work for this deadline":
    "It has grown past what a deadline can hold",
  "Everything's marked essential. Something has to go.":
    "Every part is necessary. That cannot be true.",
  "You can't get started":
    "You cannot make yourself start",
  "You've cleaned your keyboard twice. The file's still closed.":
    "Nothing is wrong. You have not opened it.",
  "Good for cutting scope. They might also find you a second dissertation.":
    "High variance. They are not always there, and they are not always kind about it.",
  "Three weeks of staring at the same diagram. Your advisor erases one arrow in four minutes. It's the arrow.":
    "Four minutes at a whiteboard and the problem is a different, smaller problem. You have been carrying it for three weeks and they put it down in four minutes and you are not sure how to feel about that.",
  "“You're asking the wrong question.” Two weeks of work go in the trash. Come spring, you'll know how many months that saved you.":
    "“You are answering the wrong question.” They are right. It costs you a fortnight of work and saves you four months, and you will only be sure of the second part in the spring.",
  "Your advisor gets excited and doubles the size of the project. You're halfway back to your desk before you remember you went in to make it smaller.":
    "They reframe it into something twice the size, get visibly excited, and you leave with a bigger problem and less time. This is the most common way an advisor makes things worse and they will never know they did it.",
  "“Have you tried the obvious thing?” Yes. “Try it again.” That's your four minutes between faculty meetings.":
    "“Have you tried the obvious thing?” You have tried the obvious thing. You say so. “Then try it again.” This is not advice; this is a person with four minutes.",
  "You get a fascinating talk about your advisor's 2019 paper. You leave with a citation and the exact same problem.":
    "They answer a question you did not ask, at length, about their own work from 2019. It is genuinely interesting. You still have the problem.",
  "Free if you can catch their attention.":
    "Free, immediate, and they may not actually be listening.",
  "Eleven seconds. “Check your version number.” You check. You now owe somebody a very good coffee.":
    "They look at it for eleven seconds and say “that is a version thing.” It is a version thing. This is the single highest-yield interaction available to anybody in a building.",
  "They had the exact same problem in March. You both stare at the empty lab wiki.":
    "They hit exactly the same wall in March and did not tell anybody, and now you both know, and you are quietly furious that this was not written down anywhere.",
  "“Huh. Weird.” They turn back to their monitor. Their terminal is just as red as yours.":
    "They say “huh, weird” and go back to their own screen. They were not being unhelpful; they were four lines into something and you were noise.",
  "They suggest restarting. You lose the state you were debugging. The bug, apparently, is persistent.":
    "They suggest restarting it. You restart it. It does not help and now you have lost the state you were debugging.",
  "Two great questions and twenty minutes of undivided attention. Neither of you has a clue, but it's the best meeting you've had all week.":
    "They listen properly, ask two good questions, and have no idea. It is still the best twenty minutes of your day and you are exactly where you were.",
  "Better odds if this is someone you've worked well with before.":
    "They will help in proportion to their name position, which is honest of them.",
  "They're first author on the next paper that needs this to work. Nine minutes later you have a working script and an apology for the variable names.":
    "They are first author on the thing this feeds, so they answer in nine minutes with a working script and an apology for the variable names.",
  "Twenty minutes on a screen share and they fix it live. You remember why you wanted to work with them.":
    "A twenty-minute call, screen shared, and they solve it live. They are enormously good at this and it is the reason you wanted the collaboration.",
  "“Sounds like a plan!” You know that exclamation point. You've sent it yourself.":
    "“Sounds like a plan!” with an exclamation mark, which is what somebody sends when they are not going to look at it.",
  "Three days later they email your question back to you and suggest adding someone to the thread.":
    "Three days. Then two sentences that restate your own question back to you, warmly, with a suggestion to loop in somebody else.",
  "They're very nice about it. They're also on exactly zero drafts that need this fixed.":
    "They are not on this paper. They are lovely about it. Nothing arrives.",
  "Search the web":
    "Search for it",
  "A long shot. Knowing your way around code helps.":
    "Mostly noise. The answer is in it about one time in five.",
  "Page two. A blog post from 2011. The third comment fixes it. Its author has left no other trace on the internet.":
    "Page two, a 2011 blog post with three comments, and the third comment is the answer. The person who wrote it has not posted since.",
  "The issue is closed as “wontfix.” Comment 47 contains a fix. Comments 48 through 93 dispute the definition of “fix.”":
    "An issue thread, closed as wontfix, in which somebody describes your exact problem and somebody else describes the fix and then argues about whether it is a fix.",
  "Someone asked your exact question in 2014. It's marked as a duplicate of an unrelated question.":
    "A question identical to yours, closed as a duplicate of a question that is not a duplicate of it, in 2014.",
  "Nine results. Three copies of the docs, four rewrites of the docs with ads, two in a language you don't read.":
    "Nine results, four of them SEO content that restates the documentation, three of them the documentation, and two in a language you do not read.",
  "Forty minutes later you're qualified to teach a seminar on a slightly different problem.":
    "Forty minutes. You now know a great deal about an adjacent problem you do not have.",
  "Fast and cheap. A convincing wrong answer can set your project back.":
    "Fast, fluent, and occasionally confidently wrong in a way that costs you a day.",
  "It restates your question in plain English. You spot the bad assumption halfway through reading it.":
    "It restates your problem back in cleaner language, and the cleaner language is the answer. It did not know anything you did not; it just said it in an order you had not.",
  "Of four suggestions, two are wrong and one is obvious. Number four would have taken you a month.":
    "Four options, ranked, with the trade-offs. Two are wrong, one is obvious, and the fourth is a thing you would not have thought of for a month.",
  "You spend ninety minutes building around two functions that don't exist. The sample code has excellent comments.":
    "A confident, well-structured, entirely fictional API. Two functions do not exist. You find this out ninety minutes later, having built on them.",
  "It tells you you're absolutely right. You were hoping one of you could figure out why it's still broken.":
    "It agrees with you enthusiastically, which is worse than useless, because it is exactly what a person who is stuck wants and exactly what they should not get.",
  "Four searches later, you confirm that the authors exist. They might like to know they've written this paper.":
    "A citation that does not exist. The authors are real. The paper is not. It takes you four searches to be sure.",
  "Give up a little work time tonight. You get energy back even if you're still stuck in the morning.":
    "Not the month off — tonight. The one that always works and that nobody counts as work, and it still costs you a piece of the month.",
  "At 6:10 a.m. you wake up knowing exactly what's wrong. You consider adding “eight hours of sleep” to the methods section.":
    "You wake up at ten past six knowing what is wrong. Nothing happened in between. This is the least explicable and most reliable debugging technique in the field.",
  "Halfway through shampooing your hair, you remember the one assumption you never checked.":
    "In the shower, unbidden, with shampoo in your hand: the assumption you never checked. You are back at the desk in forty minutes.",
  "You spend the night debugging in your head. The only thing you shut down was the laptop.":
    "You sleep badly and think about it the whole time, which is the worst of both and is what \"stop and go home\" usually means at this stage.",
  "You get a full night's sleep. The problem is right where you left it.":
    "A full night, and in the morning it is exactly as broken as it was, and you have lost the evening as well.",
  "Try a different approach if the first one fails. You get one shot at each this month.":
    "Nobody teaches this and everybody has to work it out: which of these to try, and in what order, and how long to give each one.",
  "Still want that graduation photo?":
    "The photograph can happen now",
  "Your degree is official. Your family wants to celebrate back home. Your uncle can still get the room and says he has “a very good camera now.” It's his phone.":
    "Your degree is deposited. Your family returns to the idea of celebrating at home. Your uncle still has a room and a phone camera. Neither requires a committee signature.",
  "Go home for the graduation photo":
    "Make the trip",
  "Your uncle hands someone his phone and adjusts your hood. Six tries to get the whole family’s eyes open. Zero requests to upload a PDF.":
    "At the family celebration, your uncle helps with the hood while someone else holds his phone. There are several photographs. For once, none is a required attachment.",
  "Celebrate by phone and visit later":
    "Leave the visit for another time",
  "Your family puts you on speakerphone. Halfway through the toasts you hear your uncle say, “I think you muted the doctor.”":
    "You tell them the visit has to wait. They congratulate you on the call. The degree is finished; the family photograph can wait for a date that works.",
  "We need a head count for the May hooding ceremony by Friday. You're already a doctor, so this one's optional. Travel and time off are up to you.":
    "The department needs numbers for the May hooding ceremony. Your degree is already conferred. Attending is optional; travel, work and other commitments are yours to arrange. We need an answer by Friday.",
  "Come back for hooding":
    "Attend the ceremony",
  "You rent a gown and fall in line behind someone you remember as “the Bayesian networks guy.” Your hood goes on backward. Of course that's the photo your family keeps.":
    "You rent a gown and join people you last knew by their projects. The hood goes on backwards on the first try. Someone gets a photograph before it is corrected.",
  "Skip hooding and have the hood mailed":
    "Skip the ceremony",
  "Your advisor asks for your new address. A week later, six years of graduate education arrive in a box marked FRAGILE.":
    "You send your answer. The degree remains conferred. Your advisor asks for a current mailing address; the hood arrives in a box marked fragile.",
  "Ask when you can walk next":
    "Ask about a later ceremony",
  "The office sends the next registration date. You put it on your calendar and leave the reminder off.":
    "The office sends the next registration date. You put it in your calendar. This time it is an invitation, not a degree requirement.",
  "Remember that project you shelved?":
    "You will not believe what happened to your old project",
  "{labmate} ran the experiment you never got around to. The paper's in at {venue}. You're second author. Could you check the proofs by next week?\n\nCome if you can. In a thrilling development for both of us, I no longer have to approve your airfare.":
    "Do you remember the thing you shelved in year four? {labmate} picked it up, ran the experiment you never got to, and it is in at {venue}. You are second author. I put you there and I did not ask, which I hope is the right kind of not asking.\n\nThe camera-ready is next week. Come to the conference if you can — I cannot fund you any more, which is a sentence I have been looking forward to writing for years.",
  "Pay your own way to the conference":
    "Go, out of your own pocket",
  "You book the flight without a purchase order. After twenty minutes at the poster you find your advisor in their natural habitat, next to the coffee urn.":
    "You pay for your own flight for the first time and it feels absurd and excellent. You stand at the poster for twenty minutes and then go and find your advisor at the coffee urn.",
  "Email your congratulations":
    "Send a note and your congratulations",
  "You write a long note about the experiment and why it mattered to you. Your advisor forwards it to the student, who keeps it.":
    "You reply properly, at length, and mean it. They forward it to the student, who saves it.",
  "A lab you've never heard of cites the paper you wrote at three in the morning and spent the next year apologizing for. They call it “the standard treatment.”":
    "A paper you have never heard of, from a lab in a country you have never been to, cites the thing you wrote at 3 a.m. in year three and thought was a failure. They call it “the standard treatment.”",
  "Read the paper that cited yours":
    "Sit with that for a minute",
  "Their method beats yours. On page three they explain why yours made it possible.":
    "You read their paper. It is better than yours. It only exists because yours did.",
  "Are you around campus this month? Our good coffee machine's still broken. The new place across from the library charges six dollars for a pretty decent four-dollar coffee.":
    "Are you back near campus this month? The good machine is still broken. There is a new place across from the library that charges six dollars and is worth four.",
  "Meet your old advisor for coffee":
    "Meet for coffee",
  "You talk about the lab, then about your lives. At the end you both stand up and walk out. Nobody assigns you anything.":
    "You talk about the old lab, then about what each of you is doing now. For once there is no progress report due at the end of the conversation.",
  "Catch up by email":
    "Keep it to an email",
  "You send a quick update and ask how the lab's doing. Coffee can wait until you're in town.":
    "You send a short update and a question about the lab. The reply answers the question. You leave the invitation open without booking a flight around it.",
  "{venue} would like your expert opinion. Apparently you've made it. The certificate comes as four anonymous PDFs, all due Friday.":
    "You have been invited to review for {venue}. You are, apparently, an expert now. Nobody sent a certificate; they sent four PDFs and a deadline.",
  "Spend four hours on detailed feedback":
    "Write the review you always wanted to get",
  "You cite page numbers, explain the low score, and spell out what would change your mind. Somewhere a second-year gets to eat dinner.":
    "You spend four hours on it. Specific, generous, and hard where it needs to be. Somewhere, a second-year reads it and does not cry.",
  "Knock out a review in 40 minutes":
    "Do it in forty minutes at 11 p.m.",
  "At 11:40 p.m. you click Submit. On the other side of the deadline, somebody gets “would benefit from additional experiments.”":
    "It is fine. It is not the review you always wanted to get. You know the difference, and that is new.",
  "Send your old advisor a long reply":
    "Write back properly",
  "You write three paragraphs. No status update, no attachment, no apology for the late reply. It turns out you like writing to them.":
    "You write back at length, the way you never did while you were their student, because then it would have been homework and now it is a letter.",
  "Was the PhD worth it?":
    "A question about doing a PhD",
  "Hi, I found your page through one of your papers. I'm applying this year. Every professor I've asked says it's worth it. Could you tell me what it was like for you?":
    "Hi — I found your paper and then your page. I am applying this year and everyone tells me something different. Was it worth it? You can be honest. I would rather know.",
  "“Yes, I'd do it again.”":
    "Say you would choose it again",
  "You name the work you'd do again and the terms you'd negotiate first. You tell them to ask a current student what the lab pays in July.":
    "You describe the work you would choose again and the costs you would negotiate differently. You suggest questions to ask current students. Whether they apply is their decision.",
  "“I wouldn't do it twice.”":
    "Say you would choose differently",
  "You tell them what you loved and what it cost. Their next question is a good one. “What should I ask before I accept?”":
    "You describe the work you still care about and the costs you would not pay twice. Their next email asks a better question: what should they ask the lab before accepting?",
  "Walk them through a typical week":
    "Describe it without deciding for them",
  "You write out your schedule, your funding, and the questions you wish you'd asked. You leave in the part about grading on Sunday.":
    "You explain an ordinary week, the funding arrangement, and what you wish you had asked. There is no verdict in the email. There is enough detail for another question.",
  "I found our old messages":
    "Found our old chat",
  "It's {labmate}. I was wiping my old laptop and found our chat. We both sounded so confident at group meeting. In here we had twelve consecutive messages about a paper jam.":
    "{labmate} here. I found our old chat while clearing a laptop. Neither of us sounded as confident as we looked in group meeting. The printer appears in twelve consecutive messages.",
  "Ask what your labmate's up to now":
    "Reply to the message",
  "They send a photo from their new place. You zoom in to see what's on the fridge.":
    "You ask what they are doing now. The next message is about their current life, not the lab. You keep reading.",
  "Patent office update, forwarded twice. Claims 1, 4 and 11 survived. You defended all three from a grocery store parking lot. The office lists your advisor first, then you.\n\nAn eleven-year-old policy calls the 70/30 split “equitable.” A company wants to talk about a $41,000 license. If they sign, $12,300 of that is yours.":
    "It is forwarded twice before it reaches you. The claims that survived are 1, 4 and 11, which are the three you argued for in a meeting you attended by phone from a parking lot.\n\nThe inventors are listed in the order the office received them: your advisor, then you. The revenue share is set out in a policy document dated eleven years before you arrived. Seventy per cent, thirty per cent, and the word used for it is “equitable”.\n\nThere is a licensing enquiry attached, from a company you have heard of. The figure, if it happens, is $41,000. Your share of the figure, if it happens, is $12,300.",
  "Frame the patent notice":
    "Print it and frame it",
  "You hang it in the hallway. The university spent $38,000 on attorneys. You spent the four best weekends of year four on the phone with them. Only one of those expenses has a line in the budget.":
    "It hangs in a hallway where nobody reads it, including you.\n\nIt cost the university $38,000 in attorney fees and it cost you the four best weekends of year four. Both numbers are on the record, in different offices, and no document anywhere contains both.",
  "Ask who decided on 70/30":
    "Ask, once, how the split was decided",
  "The licensing office replies in eleven minutes, quoting the policy number twice. Nine years later a postdoc asks you the same question. You know the policy number by heart.":
    "The reply is prompt, courteous, and quotes the policy number twice. It does not answer the question, because the question does not have an answer of the kind you were asking for. It has a policy, and a policy is what you get instead.\n\nYou stop asking. Nine years later a postdoc asks you the same thing and you hear yourself quote the same number, in the same tone, and there is a full second where you can feel yourself decide not to notice it.",
  "File the patent with your diploma":
    "File it in the drawer with the diploma",
  "By spring the company has stopped returning calls. No check. You look up the patent once in a while. Still there, still granted, still your name on it.":
    "The licensing enquiry goes quiet in the spring, the way most of them do. Nothing arrives.\n\nThe patent stays granted, permanently, in a database, next to your name. It is the only thing you made in six years that has a number instead of a title.",
  "A first-year comes in with an idea and spends the first two minutes telling you why it's probably terrible. You know this opening.":
    "A first-year sits in your office and says they have an idea, and it is not good yet, and they are braced for you to say so.",
  "Ask what result would change their mind":
    "Ask what they want to test",
  "You write the claim on the board. “What could we find that would make you think you were wrong?” They take the marker.":
    "You write the claim on the board and ask what result would change their mind. It is not yet a project. It is now a question you can both point at.",
  "Pick one experiment for next week":
    "Agree on a small first experiment",
  "One week, one experiment, a list of things that can wait. The student takes a photo of the board. You email the list too. You remember how much you wanted things in writing.":
    "You agree on one week and one experiment, then write down what can wait. The student photographs the board. You send the same list by email.",
  "I got tenure. Eleven years and two appeals. The dean misspelled my name in the announcement.":
    "I got tenure. It took eleven years and two appeals and I am told I should feel something.",
  "I'm on sabbatical somewhere I don't speak the language. I've finished four books. Fiction. All four of them.":
    "I am on sabbatical, in a country where I do not speak the language, and I have read four novels.",
  "We had a baby. Turns out I've been capable of leaving the building at five this whole time.":
    "We had a baby. I have discovered that I was, in fact, capable of leaving the building at five.",
  "They made me department chair. If anyone ever asks you to “give back to the department,” ask how many hours a week first.":
    "I am chairing the department, which is a punishment disguised as an honour. Do not do this.",
  "I'm retiring next year. Forty-one students. I remember every project and most of the arguments.":
    "I am retiring next year. Forty-one students. I remember all of the projects and most of the arguments.",
  "The lab moved. Your old office is a server closet now. At least they finally fixed the AC.":
    "The lab has moved buildings. Your old desk is in a room that is now a server closet, which feels apt.",
  "The dean sends a welcome letter. The department sends your startup budget. A line marked “one graduate student” costs considerably more than you remember receiving as a graduate student. You ask where the difference goes and get a link to a forty-page PDF.\n\nAt your first recruiting meeting a senior asks, “How many years of funding can you actually guarantee?” You know exactly why they said “actually.” You turn your laptop around and go through the numbers together.":
    "The department sends a welcome message and a spreadsheet for the startup budget. Your name is on an office door. The first student who asks to work with you wants to know what the project would involve; the spreadsheet wants to know which account will pay for it.\n\nYou begin an agenda of your own alongside the courses, proposals, and committee invitations. They cannot all be first. For the first time, someone else may organize their week around how you answer that question.",
  "Your first course comes with a Canvas site cloned from last fall. Three links are dead and the syllabus tells everyone to drop by a man’s office two states away. The chair calls this a light prep. You spend Labor Day fixing it.\n\nAt office hours a student shows you a solution that looks nothing like the answer key. You try it twice on the whiteboard. It works. You give them full credit, then go back through eighty papers looking for everyone else you owe five points.":
    "The course site contains last year’s slides, three broken links, and a welcome message addressed to someone else’s students. You start with the first class. Before it ends, a student asks a question that the inherited slides do not answer.\n\nPreparing a useful answer takes time. So do grading, office hours, and documenting the work for your next review. The workload form counts the hours in the classroom very precisely. You start a second list for the hours that make them possible.",
  "Your new PI draws a timeline on the board. The paper goes out here, the grant starts there, and somebody should have preliminary data by March. You add a line where your contract ends. It cuts straight through the experiment.\n\nThree weeks into the postdoc you ask for a morning off to work on faculty applications. Your PI offers to read your research statement. You open the file, change “I will defend in May” to “I defended in May,” and go for a very long walk.":
    "Your new account works before your building access does. The PI sends a draft project plan and asks what you would change. The contract has an end date; the project plan has several arrows pointing beyond it.\n\nThere is room here to pursue the problem, and work to do before you know how much. You put research milestones and application dates in the same calendar. The calendar accepts both without asking whether the experiment will cooperate.",
  "Your badge opens the front door. A second badge opens the lab. To get an account on the instrument you need a signature from a man on leave until October. A technician gives you the extension of the person who actually handles it. You write that one down.\n\nThe first time a pump dies at the lab, you ask which grad student usually stays late to fix it. A woman in safety glasses says, “Me. I’m on overtime.” She hands you a form to order a spare while she’s in there.":
    "The badge gets you through the front door. The instrument account requires another approval. A colleague shows you a facility you used to know from papers, then explains which part is waiting for a replacement component.\n\nThe work belongs to a larger mission, with a budget and reporting requirements attached. Before sharing a result outside the lab, you learn the release process. The experiment, the funding cycle, and the approval queue each keep their own time.",
  "There are enough GPUs to run every experiment you cut from your dissertation. A product manager asks which result would make the team delay the release. You circle one row. The cluster finishes the job in the time it used to take to get off the waitlist.\n\nYou write up the result and send it to the team. By Friday it’s in the next build. Six weeks later legal gets back to you about the paper. Could you please remove the sentence explaining what the company does?":
    "You can launch the experiment once the compute allocation is approved. The team has people who understand the problem and a roadmap that explains why the company currently wants it solved. At the first meeting, someone asks what a useful negative result would look like.\n\nYou begin a research plan and learn the publication review process. A result may become a paper, a product change, or an internal document. Those routes need different kinds of evidence, and the roadmap can change before any of them is ready.",
  "Your first ticket has four steps to reproduce a bug. Step three works fine on your machine. By lunch you’ve tracked down the old version that breaks it. During standup you explain why the bug is interesting. Nobody disputes this. They would also like it fixed.\n\nYour first code review comes back with a dozen comments. You brace for a lost weekend. One comment says “nit,” ten are from a bot, and the last one is a teammate asking if you want to pair on the test after lunch.":
    "Your first task is a bug with steps to reproduce it. Step three does not reproduce it. A teammate helps you find the missing condition, and your first change goes into review with a comment about a variable name.\n\nThe team needs working software, explanations other people can use, and estimates for work you have not done yet. Some research habits help; some need adjusting. The backlog contains enough unsolved problems. Deciding which ones deserve a week is now part of the job.",
  "Your first backtest makes enough money to endow a chair at your old department. A colleague leans over and checks the box marked “Include transaction costs.” There goes the chair. You spend the rest of the week getting back to zero.\n\nOne evening you catch a subtle leak in a dataset the whole team uses. It’s the cleanest result you’ve had in years. You’d love to tell your old lab about it. At dinner you settle for telling them the office has a pretty good dental plan.":
    "The first backtest looks promising. A colleague asks about transaction costs, and the line on the chart becomes less promising. You save both versions. The review meeting spends most of its time on the assumptions beneath the graph.\n\nThe work brings data access, confidentiality rules, and decisions with money attached. A good result in the past is not a promise about the next trade. You start learning how the team sets limits, and how to explain work that will not appear on your public page.",
  "The demo takes eleven minutes. The potential buyer has exactly one question. “Can I export it to Excel?” You try to steer the conversation back to the algorithm. They open a spreadsheet to show you why they need the button.\n\nYou put payroll on the calendar as a recurring event. Your cofounder points out that you can only afford four occurrences. By Friday the export button works. You call the buyer back, skip the slides, and ask who can sign a purchase order.":
    "The company has a name, a demo, and a spreadsheet showing how long the money lasts. A prospective customer likes the demo and asks whether it can do something it currently cannot. Nobody asks about the theorem.\n\nYou have decisions to make about the product, ownership, and what you can afford to promise. Research still matters, but it shares the week with invoices and calls. The next milestone is getting someone to use the thing when you are not standing beside it.",
  "The university lists you as a research scientist. Two students need help with the code you maintain, a collaborator wants a release by Friday, and the grant paying your salary ends in June. The department website has you under “Permanent Staff.”\n\nOn the renewal form you have to estimate the impact of the software. You start counting citations. Then you search your inbox for “Sorry to bother you, but is the server down?” and add an entire page of labs to the list.":
    "The new title is in the directory. The codebase still needs a release, and two students want help before lunch. Your appointment is tied to project funding; the dependency list does not have an end date.\n\nYou begin negotiating what you can maintain, what needs another person, and how the work will be credited. New features have a place in the proposal template. Keeping old features working takes a little more explanation, usually after one stops.",
  "To set up direct deposit you need a local bank account. To get a local bank account you need a letter from payroll. A colleague walks you over to an office that isn’t listed anywhere on the website. Fifteen minutes later you’re both getting coffee.\n\nThe old lab sends a recurring invite for two in the morning, your time. You nearly accept out of habit. Instead you propose alternating who gets the lousy slot. Your former PI replies, “Oh wow. Is that what time it is there?”":
    "The offer becomes an address, a local account, and a folder of documents whose names you are still learning. A colleague explains how this institution works. Another colleague gives a different explanation. You keep both sets of notes.\n\nThe contract sets some expectations; the first weeks reveal others. You begin fitting the work around the commitments you brought with you, while old collaborations now require more scheduling. The move changes the practical questions. It does not supply one agreed reason for having moved.",
  "Your first policy brief is due Thursday. It has to fit on two pages. You ask what happens on Friday. Someone is voting on the budget. You go back to your draft, cut the literature review, and move the dollar figure up from page nine.\n\nAt the hearing an aide flips straight to a footnote and asks whether the estimate holds for rural counties. It doesn’t. You spend lunch working out a range with her. For once you get to find out what the person asking the question plans to do with the answer.":
    "The first brief needs to fit on two pages. The evidence does not. You ask who will read it, what decision it informs, and which uncertainties the deadline leaves time to investigate. The template has more room for recommendations than caveats.\n\nYour research training helps with the sources. You are learning how budgets, consultation, and implementation change what can be recommended. A careful paragraph may shape a decision or remain in an attachment. You start finding out who reads the attachments.",
  "You finish the PhD with no signed offer. The university gives you thirty days to move your email and about six hours before the alumni office asks for a donation. You forward the job applications to a personal address first.\n\nA friend texts, “Any news?” You type the paragraph about the market you’ve been giving people at parties, then delete it. “Nothing yet. Do you still know someone on that team in Boston?” They send back a name and ask for your résumé.":
    "No position is signed when you finish. The application spreadsheet has dates, contacts, and several versions of the word pending. You check which university access ends when, and what expenses need covering next.\n\nThe degree is complete; the employment question is open. You can follow up, widen the search, ask for practical help, or reconsider what you want to pursue. Those choices have costs and constraints. None requires you to turn this interval into an inspiring story before you have lived it.",
  "You back up the code, the notes, and all six drafts of the dissertation. For the first time in years you can call the folder “Archive” without adding a reminder to open it again on Monday.":
    "You save the unfinished dissertation with the code and the notes. The filename still says draft. The work has a place in the archive even without a defense date; whether you return to it is a question for another calendar.",
  "The registrar wants twelve dollars for proof of your master’s degree. You pay it, open your résumé, and give the project you spent two years on a little more room than the degree.":
    "The transcript lists the master’s degree. Ordering a copy costs twelve dollars. You put it beside the work you can show and start deciding which parts belong on the next application.",
  "At lunch someone at the new job asks about grad school. You give the thirty-second version. They nod and ask if anyone’s shown you how to get reimbursed for the move.":
    "The new job has its own forms, acronyms, and people who know where things are kept. When someone asks about the PhD, you give the version you want to give. Then the conversation returns to the work in front of you.",
  "On Tuesday you still check the time at 2:55. By three you’d usually be in lab meeting, trying to remember what you did all week. Today you put your phone back down.":
    "The calendar has an empty space where group meeting used to be. At first you still check the time. There is no recovery deadline in the space, and no progress report to send about it.",
  "The transfer form asks you to name your next advisor. You skip that box and ask the department two questions. How much funding comes with you? Who gets to keep working on the paper?":
    "The office asks for a preferred next advisor on a form you have not yet decided to submit. You leave the field blank while asking what can transfer and what cannot. A blank field is not an agreement to start over.",
  "You put the statements, the school list, and every version of your CV in a folder marked with the year. A friend asks what you’re doing next. You tell them what you’re doing Saturday.":
    "You put the application materials in a folder with the year on it. They are available if you choose another cycle. The next calendar could contain applications, work, or something you were postponing; none of those decisions is due tonight.",
  "You ask the committee for its decision in writing and pick up a copy of your transcript. You want a record of what you finished here, too.":
    "You request the committee’s written decision and a record of the coursework you completed. The decision does not change. The record is more specific than the word you have been using for the whole experience.",
  "Your first user asks where to click to undo a mistake. There’s no button for that. You watch them do the whole task over, then move “Undo” to the top of the list.":
    "The prototype reaches someone who was not in the lab. Their first question is about a button, not the method. You write it down. Whether there is a business here is still a question, and this is a different way of investigating it.",
  "You leave the program to look after your health. The withdrawal form asks when you expect to be back. You leave that box blank.":
    "You leave the program. Recovery no longer has to fit between meetings. The withdrawal form still asks for an expected return date.",
  "You leave the program to try selling the product. Your first sales call is Monday.":
    "You leave to work on the product. There is no committee to approve it; there are customers who may not want it.",
  "You and your advisor are done working together. The department wants a transfer form. You want to know who’s paying you next month.":
    "This advising arrangement cannot continue. The department has a form for changing it, and questions the form does not answer.",
  "You accept the job, hand off the lab files, and check which pieces of your own work you’re allowed to take with you.":
    "You accept the offer and arrange the handover. The research files stay in the lab; you keep a permitted copy of your own work.",
  "You leave with a master’s. The registrar updates your degree, and you take “expected” off the education line of your résumé.":
    "You leave with an MS. The department changes the degree line in its records. You keep the completed work and the questions that remain open.",
  "Nine days later you’re back home running the family business. Forty-one people, a warehouse, and a payroll spreadsheet your dad updates by hand. You automate it in a week. He checks the first run with a calculator and finds a mistake.\n\nYou sit down with him and trace it to a rule about overtime nobody thought to write down. You spend the next two years finding those rules. It feels a lot like doing research, except you know all forty-one people who care whether you get the answer right.\n\nYou send your old department money for a scholarship. They offer to put your name on it. You ask them to put “Fifth Year” on it instead. You remember exactly when the guaranteed funding ran out.":
    "You are on a plane within nine days, which is the fastest you have moved on anything in four years.\n\nThe firm is smaller than the story about the firm and it is also entirely real: forty-one people, a payroll, a warehouse, and a spreadsheet your father maintains by hand and understands completely. You rebuild it in a week. Everyone is amazed. You are quietly embarrassed at how easy the first thing you did here was.\n\nWhat surprises you is that the PhD training is the part that transfers, and not the way anyone would have predicted. Not the topic. The habit of sitting in front of something that does not make sense yet, on purpose, without flinching, for as long as it takes. Nobody in that building has been trained to do that and you cannot un-know it. Two years in you fund a scholarship at your old department, anonymously, and specify that it is for the fifth year, because you remember exactly which one nobody funds.",
  "Tenure-track professor":
    "The Six-Year Review",
  "“I just started my own lab.”":
    "\"I just started my own lab.\" — Assistant Professor, tenure-track",
  "Apply to forty departments. Fly out to four. Land one job with a six-year probation period.":
    "Forty applications, four flyouts, and if it works you begin another six-year evaluation the week you unpack.",
  "You pick the questions and find the money to pay your students. In year six the department asks six people outside the university whether to keep you. You’ll spend a lot of time being nice to people at poster sessions.":
    "You choose the questions now, which is the entire point and is not nothing. You also fundraise the stipend of the student who works for you. The case is decided in year six, partly by six letters from strangers you are never allowed to read.",
  "Teaching professor or lecturer":
    "The Annual Renewal",
  "“I actually love the teaching part.”":
    "\"I actually love the teaching part.\" — Teaching Professor / Lecturer",
  "Give a sample lecture to a room full of professors pretending to be freshmen. Get a contract through August.":
    "A teaching statement, a sample lecture delivered to a room of people grading it, and a contract that ends in August and is renewed in March.",
  "Four courses, three different preps, three hundred students. In October they all want to see you at office hours. In March you find out whether the department wants to see you in September.":
    "The load is the job: four courses, three preps, three hundred people who need you in October. You will be the best instructor in the building and be introduced at the faculty meeting as teaching faculty, with the adjective, by someone who means nothing by it.",
  "Postdoctoral appointment":
    "Contingent on Funding",
  "“It’s a two-year thing.”":
    "\"It's a two-year thing.\" — Postdoctoral Researcher",
  "Spend two years doing research on someone else’s grant. One renewal if the money comes through.":
    "Two years on somebody else's grant, renewable once, in a building that may or may not be this one.",
  "A good postdoc buys you time to write. A bad one changes the job title on your pay stub and leaves everything else exactly as it was. Either way your new PI wants your paper out by spring. Their renewal is due the week you go back on the market.":
    "It is the only job that pays you to publish and to do nothing else, which makes it either the best two years of your research life or the same desk with a new payroll code. Both are common, and you will not know which until month eighteen. Your PI has a concrete reason to want your paper out: their renewal is the same spring as your market.",
  "National lab scientist":
    "The Clearance Queue",
  "“I can’t really talk about it.”":
    "\"I can't really talk about it.\" — Staff Scientist, federal laboratory",
  "Get the offer in March. Spend the summer on a background check. Pick up your badge in November.":
    "An offer in March, a background investigation through the summer, and a badge in November.",
  "Work with equipment your old department could only afford to visit. Many projects here are funded for decades. Check the posting before you apply. The weapons jobs and federal fellowships on this board require US citizenship. Some open labs can hire internationally if you can wait out the paperwork.":
    "Equipment no university can afford, a pension, a forty-hour week that is genuinely forty hours, and problems that stay funded for decades because they are national problems rather than fashionable ones. Weapons-program and clearance-track lines are US-citizen only, and so are the federal associateships. The open-science facilities hire foreign nationals through a process measured in quarters. Which door you are standing at decides the answer.",
  "Industry research scientist":
    "Pending Legal Review",
  "“I still publish.”":
    "\"I still publish.\" — Research Scientist, industrial lab",
  "Get the GPUs you spent three years begging for. The product team gets to pick the question.":
    "The compute you queued three years for, available on a Tuesday, on a problem chosen in a different building.",
  "Your new teammate wrote half the papers in Chapter 2. There’s money for experiments, conferences, even interns. Ask who signs off on publication before you start. One product launch or reorg can turn your next paper into a very nice internal memo.":
    "You do still publish, and often better work, right up to the quarter your result touches the roadmap. The pay has a comma where the stipend had a decimal point, and the person at the next desk wrote the paper your thesis cites in chapter two. You are also one reorg away from a manager with a different theory of what your team is for.",
  "Software engineering job":
    "Two Years of Equivalent Experience",
  "“You’ve used the thing I work on.”":
    "\"You've used the thing I work on.\" — Software Engineer",
  "Ship software to a million people. HR counts your entire PhD as two years of experience.":
    "They bring you in at mid-level, count the doctorate as two years of equivalent experience, and hand you something a million people will use.",
  "You start a level above a new grad. The interview prep takes a while, especially if you last saw a balanced tree on your qualifying exam. The part you already know how to do is tracking down a bug that appears once every three weeks.":
    "This is the most common outcome for a CS PhD and it is a good one, and the field trained you to apologize for it. Six years convert to exactly one rung on a ladder someone else designed. What transfers is not the thesis: it is that you can hold an unsolved problem for a year without panicking, which is rarer on a team than anyone there will tell you.",
  "Quant researcher":
    "The Non-Compete",
  "“It’s basically the same math.”":
    "\"It's basically the same math.\" — Quantitative Researcher",
  "Get through five interviews. Four test your math. One tests how you react when someone points out a mistake.":
    "Five rounds, four of them mathematics, and the one that decides it is the one where they watch you be wrong out loud.",
  "You can check an idea against the market by Friday. If it works you’ll get a bonus and a very specific list of people you can’t discuss it with. Read the noncompete. It may have a longer shelf life than the idea.":
    "It is real research with a merciless numerical referee that answers by Friday. None of it will be published, cited, or explicable at a dinner party, and the half-life of your best idea is months. It buys your parents a roof and a flight whenever they want one. It does not buy one person who wants to hear how the day went, and nobody there claims it does.",
  "Startup cofounder":
    "The One-Year Cliff",
  "“It’s early, but it’s going well.”":
    "\"It's early, but it's going well.\" — Cofounder",
  "Build a demo and find a paying customer. Your first shares vest after a year, if the company lasts that long.":
    "You, a cofounder, a demo, and four years of equity that starts existing twelve months from now.",
  "Monday is hiring. Tuesday is payroll. Wednesday the landlord wants a personal guarantee. By Thursday you’ve got a whole afternoon to do the research that made you start the company. You own part of the business, though it may be years before you can sell a single share.":
    "You are the recruiter, the payroll, and the person who calls the landlord; the research is now about a fifth of the week and the best fifth. Most of these end quietly, the founders are fine, hired within a month, and telling the story for a decade. The equity is a house or a story and you cannot know which for roughly seven years.",
  "University research staff":
    "The Soft Money Line",
  "“I run the lab, technically.”":
    "\"I run the lab, technically.\" — Research Scientist / Research Software Engineer, university",
  "Keep doing research or building software at a university. The grant pays your salary until it runs out.":
    "Stay in the research and skip the professorship: a university post paid entirely from grants somebody else has to keep winning.",
  "The lab has had three PIs in twelve years and still runs your code. You get to spend most of the week on the science. Every spring the department asks you to document why it would be inconvenient to lose you in June.":
    "You do the science and skip the part that makes you eligible to do the science, which is an excellent trade right up until the renewal. Research staff hold up more labs than the field admits, and the code outlives most of the papers it produced. There is no tenure clock, which is a relief, and no tenure, which is the same sentence.",
  "Faculty or research job abroad":
    "The Residence Permit",
  "“The flight’s only nine hours.”":
    "\"The flight's only nine hours.\" — Faculty or research post outside the US",
  "Trade some salary for a longer contract. Check what the move means for your family and your visa.":
    "A post where the salary is lower, the contract is longer, and the health insurance is not attached to your job.",
  "Some of these jobs are permanent years before your US classmates come up for tenure. The deciding factor might be your partner’s license, a parent who needs help, or the cost of a trip home. The old lab will continue to schedule meetings on Eastern time as a matter of principle.":
    "For a large share of international students this is the better offer, and the US market describes it as leaving. You can be permanent five years before your American cohort is reviewed. The reasons are usually a parent, a partner's licence that only transfers one direction, and a permanent contract at thirty-two — and only sometimes the science. What it costs is proximity: you are the one in the group chat who is asleep during the deadline.",
  "Science policy fellow":
    "The Program Solicitation",
  "“I’m on the other side of the panel now.”":
    "\"I'm on the other side of the panel now.\" — Science-policy fellow",
  "Spend a year at an agency or foundation. Write the two pages a staffer reads the night before a vote.":
    "A fellowship year inside an agency or a foundation, and then the two pages a legislative staffer reads at eleven at night.",
  "You read four hundred proposals, help decide what gets funded, and get cited by absolutely nobody. The federal fellowships here require US citizenship. Foundations, think tanks, and standards groups have their own rules.":
    "You stop producing results and start deciding whose results get funded, which is more influence than your thesis was going to have and a much worse story at a reunion. You will read four hundred proposals and write the one paragraph that redirects a subfield, and you will be cited for it by nobody. Federal fellowships require US citizenship; foundations, standards bodies and think tanks do not, and hire the same people.",
  "Graduate without an offer":
    "Kept on File",
  "“I’m still interviewing.”":
    "\"I'm figuring out the next thing.\" — graduating without a placement",
  "Finish the degree now and keep looking after graduation.":
    "You defend, you graduate, and nothing is signed in May, because May is not when this resolves.",
  "A search can close in April and make an offer in July. Rent still comes due on the first. Check how long your insurance, email, and work authorization last. Ask a recent grad how long they actually waited. That part rarely makes the department newsletter.":
    "Searches close in April and the phone rings in July, August, September. Almost everyone who has been through it leaves it out of the retelling, which is exactly why it looks rare and never is. The quiet belongs to the field, not to you. The costs are money and, if your status is stapled to the university, a calendar somebody else wrote. The only real risk is deciding the calendar was about you.",
  "You don’t need sponsorship for this application.":
    "The question does not apply to you, which is itself the point.",
  "You checked “No.” HR will still ask for proof of work authorization on your first day. The I-9 has no box for “I really wanted an interview.”":
    "You considered answering no. The offer letter has an I-9 clause and the clause is not decorative — it would surface on your first day, in a room, with a folder.",
  "That job board is closed this month.":
    "That board is not open this month.",
  "Not enough Energy to send this application.":
    "Not enough Energy for an application worth sending.",
  "Four rejections in under an hour. On the fourth one you recognize the line break before “Unfortunately.”":
    "Four of them now, all the same length, all inside the hour. You have started to recognise the shape of the paragraph before you read it.",
  "Applied to {name}. {note}":
    "Applied: {name}. {note}",
  "We’d like to offer you the position. {hook} Please send us your best estimate for a defense date. We can wait until graduation for your signature.":
    "We are delighted to offer you the position. {hook} Please send an estimated defense date soon. We can wait until graduation for your signature.",
  "{name} sent an offer. You scroll straight to the salary, then go back and read the rest.":
    "An offer from {name}. You read it standing up.",
  "Can we schedule a first interview?":
    "Scheduling a conversation",
  "Invitation to interview on site":
    "An invitation to visit",
  "{name} invited you to {stage}.":
    "{name}: through to {stage}.",
  "a screening interview":
    "a screen",
  "an on-site interview":
    "a campus visit",
  "Ten rejections. You know which way an email is going by the placement of the word “thank.”":
    "Ten. You have stopped reading past the first line, which is the line that tells you.",
  "Twenty-five rejections. Your inbox now files them automatically. You still check the folder in case it got one wrong.":
    "Twenty-five. You keep them in a folder now. You are not sure why and you are not going to stop.",
  "Your advisor already knows you’re applying.":
    "They already know.",
  "You haven’t applied anywhere yet.":
    "There is nothing to disclose yet.",
  "There’s no active application to withdraw.":
    "There is nothing to withdraw.",
  "This internship cycle is closed or you’ve already applied.":
    "Applications are not open, or you have already been through this cycle.",
  "Forty applications. Six automated rejections. Thirty-four companies still “reviewing your materials.” You close the tab with everyone’s summer announcements.":
    "Nothing came back. Forty applications, six automated rejections, and thirty-four silences. This is the ordinary outcome and nobody posts about it.",
  "Summer offers in your inbox · {n}. Next up, telling your advisor.":
    "{n} internship offer(s), for the summer. Now the harder conversation.",
  "Summer internship offer":
    "Offer — summer internship",
  "We’d like to offer you a summer position. {label}. The internship runs twelve weeks starting {from} and pays ${salary} a month. Please sign all nineteen pages. The pay is on page four.":
    "We would like to offer you the summer internship: {label}. Twelve weeks from {from}, at ${salary} a month. The formal paperwork is attached; it is nineteen pages and four of them matter.",
  "You told your advisor about the internship.":
    "You told them about the internship.",
  "You’ve already tried that argument.":
    "You have tried that.",
  "“Fine.” They close the calendar without adding your dates.":
    "They say “fine.” The word does no work at all.",
  "You’re spending {from}–{to} at {company}. You check the monthly pay twice to make sure it isn’t the summer total.":
    "Internship confirmed at {company} for {from}–{to}. Summer has a salary now.",
  "In May you could explain every line of this code. In September you’re searching your own commit history for clues. Give it until February.":
    "The research skill you had in May is not the research skill you have in September. It comes back. It takes until about February.",
  "Work authorization":
    "Work authorisation",
  "(my work permit expires)":
    "(with a document that expires)",
  "“No” gets you past this screen. HR still checks your work authorization on day one.":
    "Answering no clears the screen and surfaces again at the I-9, in a room, with a folder.",
  "Your advisor hasn’t heard about the search.":
    "Your advisor does not know.",
  "Tell my advisor I’m applying":
    "Tell them yourself",
  "Opens in year {n}.":
    "Opens from year {n}.",
  "Letters received · {have} of {need}. You need the rest before you can submit. At least they haven’t charged you yet.":
    "{have} of {need} letters. The portal will not transmit an incomplete file, and it says so before it takes the fee.",
  "This job requires US citizenship.":
    "This position requires US citizenship. The posting says so in the second line.",
  "This employer doesn’t sponsor work visas.":
    "This employer does not sponsor work visas. The form asks; the form is the whole conversation.",
  "This job requires two semesters of teaching experience.":
    "They want evidence you have taught. Two semesters of it, minimum, and you have none.",
  "You need at least one accepted paper to apply.":
    "The search asks for a publication record. You do not have one yet.",
  "A rough year. Four jobs you bookmarked in October disappeared in November. The application fees cleared just fine.":
    "Searches are down this year. Four postings you bookmarked in October were cancelled in November.",
  "Fewer openings this year. Every search committee thanks you for applying to “an unusually competitive pool.”":
    "A thinner year than last year. Everyone says so, in the way people say it when they are hoping to be contradicted.",
  "Everyone’s hiring. Even your advisor has started forwarding job ads.":
    "Everyone is hiring. This will not be true in eighteen months and everyone knows it and nobody says it.",
  "A typical year. Jobs go up in October and the best ones close while you’re still on page one of the research statement.":
    "An ordinary year. The postings go up in October and the good ones close before you have finished the statement.",
  "About as many jobs as last year. The department still calls every hire “an exciting expansion.”":
    "A flat year. No wave to ride and none to be caught under.",
  "This decision is already off the table.":
    "This company decision is no longer current.",
  "You need a paper accepted during this PhD before you can pitch a new company.":
    "A new proposal needs an accepted research paper from this run.",
  "Equity split · you {you}%, advisor {advisor}%, university {university}%, business cofounder {cofounder}%.":
    "Company equity: you {you}%, advisor allocation {advisor}%, university {university}%, commercial cofounder allocation {cofounder}%.",
  "No guaranteed salary. Your landlord won’t take stock options.":
    "No salary is committed. The shares are not money for rent.",
  "You’ve filed the dissertation. You can join the company now, but you’ll still need to raise money.":
    "Your degree is deposited. Joining is now a choice; the funding round still needs work.",
  "Cofounder, paid in shares":
    "Founder, with a cap table",
  "The agreement includes a stake in the company and no salary commitment. Your cofounder opens a spreadsheet and asks how many months you can go without a paycheck. You were hoping to ask them the same thing.":
    "There is no salary commitment. The next document is a budget, and the rent line cannot be paid in percentages. The agreement is signed; the company still has to be built.",
  "Does not sponsor work visas. Expect an automatic rejection if you apply.":
    "Does not sponsor. You may still apply, and you will hear back the same afternoon.",
  "There is no third box for “Your university sponsored my advisor, my committee, and the person who wrote this form.”":
    "There is no third box. There is no field for “yes, but the university does this constantly and it is four forms.”",
  "Your cofounder no longer supervises you. Set limits on how much time you’ll spend on the company.":
    "The founding advisor no longer supervises you. Protect your degree work directly.",
  "You go full time at the company you started with “{title}.” Your doctorate remains unfinished.":
    "You leave the program to work full time on the company built around “{title}”. The doctorate remains unfinished.",
  "Nine months of salary. Spend the other three writing grants to pay yourself for writing grants. A dozen people in your field get a say in your tenure case. Time to start saying hello at conferences.":
    "Nine-month salary, so you spend each summer writing grants to pay yourself for the summer you spent writing grants. Tenure is decided by people outside your field reading letters from twelve people inside it, which is six years of being extremely pleasant to everyone, everywhere.",
  "You get a three-year contract with no path to tenure. The department has renewed it for a decade. Everyone says it’s “basically permanent.” HR left “basically” out of the letter. They left “permanent” out too.":
    "Not tenure-track. A three-year renewable contract, renewed without incident for a decade, which everyone describes as “effectively permanent” in exactly the tone people use for things that are not. The salary is real and the security is not.",
  "One year. One possible renewal. You can apply for the permanent job next fall, right around the time you’ll be writing three different midterms.":
    "One year, renewable once, and the search that would make it permanent is the search you will be applying to next fall while teaching three preps. This is the most common thing that actually happens to a person with no offer in May, and nobody puts it on the department website.",
  "Two years with the group you came here for. Nineteen people share a director whose next opening is in March. Your first appointment at the immigration office is sooner. You renew your permit every four months.":
    "The group is the reason you applied, and there are nineteen of you in it; the director’s calendar opens in March. Two years, a residence permit renewed in four-month increments, and a language you will learn precisely to the depth of the supermarket.",
  "Take three years of funding to the lab of your choice. At conferences people will introduce you by the name of the fellowship, then ask which schools are recruiting you.":
    "Three funded years, portable, and a title people begin using in place of your name. It also fixes the expectation permanently: the fellowship was supposed to be the hard part, so any outcome after it that is not a faculty job comes with an explanation you will give at parties for a decade.",
  "Two years at triple the university rate. Legal takes six weeks to clear a paper and asks you to cut the dataset. Everyone mentions a permanent job except the person writing the offer.":
    "Roughly triple what a university would pay, for two years, with publication approval that usually clears in six weeks — minus the dataset, so what you publish is a smaller true version of what you did. Everyone mentions conversion to full-time and nobody puts it in the letter.",
  "You write the grant that pays your salary. University policy says only faculty can lead it, so someone else signs as PI. Repeat every year you’d like to keep getting paid.":
    "No tenure clock, which reads as safety until you reach the sentence about annual renewal contingent on funding — and the funding is the proposals you write. University rules require a faculty PI, so the line item that pays your salary sits under somebody else’s name.",
  "Scientists around the world use the machine. You keep it running. The hardware gets seven years before retirement, and you get a very long list of papers that thank you on page twelve.":
    "Unclassified, internationally staffed, internationally used — the machine is open to the world and the building next door is not. You become the world authority on an interconnect that is scheduled for decommissioning in seven years, and the science that ran on it thanks you in the acknowledgements.",
  "You’ll probably stop publishing within eighteen months. On the upside, people who sat on your papers for a year now answer your email by lunch. Your panel funds eleven proposals out of two hundred.":
    "You will stop publishing within about eighteen months, and nobody warns you that the stopping is usually permanent. In exchange, everyone in your old subfield answers your emails inside the hour — you sit on the panel that says yes to eleven proposals out of two hundred, and all of them know it.",
  "You can publish work that’s eighteen months out of date. The best paper of your career will circulate as a private thread among fourteen engineers. Three will react with a thumbs-up.":
    "You will do the most interesting work of your life and be unable to describe it to a customs officer, who will ask. Everything you are allowed to publish is eighteen months behind what you already know, and the good version of the paper exists as a thread with fourteen people in it.",
  "You pick your own research question. The annual review has just one slide. Explain why the parent company still needs a lab. The group photos down the hall used to have four times as many people in them.":
    "The freedom is real — you still pick your own problem, which almost nowhere else offers. There are also a quarter as many of you as there are people in the photographs along the corridor, and once a year the parent company asks the lab to explain what it is for, on one slide.",
  "A hundred million people will use your work. Nine people will coauthor the paper. One product manager gets to decide what you work on next.":
    "Your work will reach a hundred million people, which almost no academic can say, and the paper about it will have nine authors and the interesting part in the appendix. You have a research agenda; it has a roadmap; the roadmap has an owner and it is not you.",
  "You can afford a house and sleep through the night. By year six half the words on your résumé are internal tool names. You need a glossary to apply anywhere else.":
    "Nothing here is ever urgent, and it takes about a year to stop hearing that as an insult and start sleeping. The salary buys a house rather than a lifestyle, and the cost is slow: by year six your résumé is a document about this company rather than about the field.",
  "It takes eighteen months to find out if your fix worked. It could end up in a car in 2038. In the meantime, twice a week, somebody will ask for an update.":
    "Physics does not do sprints. The bug you find in March ships in a car in 2038 or does not ship at all, and either way the feedback loop is eighteen months long — you will learn to hold an opinion for a year and a half with no evidence either way.",
  "You get 0.6% of the company as it stands today. Try adding two rounds of funding to the spreadsheet. That much smaller number is what you’re taking a pay cut for.":
    "The 0.6% in your offer letter is 0.6% of the company as it exists today, and you will do the dilution arithmetic exactly once, at 1 a.m., in a spreadsheet you close without saving. The gap between this salary and the one down the road is what the ticket costs.",
  "The research is done. Next up, payroll, a security questionnaire, and a Tuesday demo for investors who already passed once. You’re also in charge of health insurance for two close friends.":
    "The research is finished — that was the fun part — and the next four years are payroll, a security questionnaire from someone else’s lawyer, and a Tuesday demo for people who will not invest. Your name is on the lease, the bank account, and the health plan that covers your two friends.",
};

// Some scenes import individual dictionaries, others use the merged UI.
export function withCareerCopy(dictionary) {
  for (const [source, savedKey] of Object.entries(careerTerms)) {
    if (!Object.hasOwn(dictionary, source) && Object.hasOwn(dictionary, savedKey)) dictionary[source] = dictionary[savedKey];
  }
  return dictionary;
}
