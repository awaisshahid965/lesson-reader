# Translate, don't inflate

*Builds on the last lesson: silence is a filter, not a verdict.*

Two résumé lines. Read them both.

```text
A   "Built a gym class booking feature using Node.js and MongoDB."

B   "Eliminated double-booking on limited-capacity classes with a database
     uniqueness constraint and conditional writes, turning a silent data
     race into a clean, retryable failure."
```

One of them gets a callback. The other one goes on the "no" pile of a tired recruiter with ninety more to read.

Here is the part that should bother you. The same person wrote both lines. Same project. The same code underneath. Nothing was added, and nothing was exaggerated. No new skill appeared between line A and line B. Line B took about four minutes to write.

Those four minutes are the difference between invisible and interviewed. Most skilled people are stuck in the gap between the work they did and the words they used. That gap closes one line at a time. So what exactly changed between A and B?

## One line is what gets read

First, why care so much about one sentence? Because one sentence is the size of the thing being judged.

A stranger abroad can never watch you work, so they judge your description of it. And they read that description in small pieces.

```text
the search        reads your words, one by one
the recruiter     their eye lands on four or five lines
the client        skims the first two sentences of your proposal
```

Nobody reads your career. They sample it.

So the **bullet**, one line about one piece of work, is the smallest piece of your signal that still carries meaning. It either lands or it doesn't. And everything else is made of bullets. Your résumé is bullets. Your profile is bullets. Your proposal is bullets. An interview answer is a bullet you expand for ninety seconds.

Get the bullet right, and you can build everything else from it. Get it wrong, and every page you own is wrong in the same way, all at once. That is why you fix it first.

## The ladder

Take one real piece of work. Sam built a class booking system for a chain of gyms. Members reserve a spot in a spin class, and each class has limited room. It is ordinary work. Sam has never once thought of it as impressive.

Here is that same work, described five ways.

```text
level 0  the tools      "Node.js, MongoDB, Redis."
level 1  the activity   "Built a booking feature using Node.js and MongoDB."
level 2  the thing      "Built a class-booking system with capacity limits
                         and confirmation emails."
level 3  the decision   "Eliminated double-booking under concurrent requests
         and its name    with a uniqueness constraint and conditional writes."
level 4  + what changed "...turning a silent data race into a clean,
                         retryable failure."
```

Level 0 is a shopping list. It says you were in the room, and anyone can type it. Level 1 says you did something, but "built a feature" describes almost every developer alive. There is nothing to ask about. Level 2 lets you picture the system. Still, it says what existed, not what you added.

At level 3, something changes. You stop hearing what Sam built. You hear what Sam decided, and what Sam knew. Level 4 adds the result: the problem, the choice, and the world after it.

Before you read on, guess. How much of Sam's code changed between level 0 and level 4?

## Not one line of code changed

None of it. The code is identical at every level.

Look at the ladder again. Levels 0 to 2 describe someone doing work. Levels 3 and 4 describe someone making decisions. To a reader, that is the whole difference between "developer" and "senior developer."

Senior, on paper, is not harder work. It is judgment the reader can see.

**A senior line shows a decision, not a task.**

## Three ingredients

A bullet reaches level 4 when it carries three things. Miss one, and it slides back down the ladder.

| Ingredient | In Sam's bullet |
|---|---|
| The name: what the industry calls the pattern | "uniqueness constraint and conditional writes" |
| The problem it solved | "double-booking on limited-capacity classes" |
| What changed afterward | "a clean, retryable failure" |

**The name.** Every common problem in software already has a name. Sam stopped two people from grabbing the same last spot. The industry calls that problem a **race condition**: two requests arrive at once, and neither knows about the other. Sam's fix was to let the database decide that only one can win. That is a **uniqueness constraint** with a **conditional write**, a save that only happens if a rule still holds. Sam learned nothing new to write that sentence. Sam only learned what the thing is called.

## The name does two jobs

The name helps you at both filters from the last lesson.

The recruiter's search can only match words. "Race condition" appears in a hundred backend job posts. "Booking feature" appears in none.

The human, in their first few seconds, is also matching words. Someone who writes "cache invalidation" has clearly met cache invalidation. The exact word gives you away, in a good way.

> **Curious:** A job asks for PostgreSQL, and Sam's booking system used MongoDB. Does the name "race condition" still help Sam with that job?

## Problem and consequence

**The problem.** A decision with no problem behind it is just a taste. "Used Redis" is a taste. Compare it with this: "the class list recomputed availability on every page load and took most of a second." That is a problem. Now any fix you name has a reason to exist. The problem also makes the bullet interesting, because it holds a tiny story.

**What changed.** Say what was different afterward. Use a number if you really measured one: "cut load from ~800ms to ~90ms." If you never measured, never invent a number. Say the true result in words instead: "so availability never went stale." A small true result beats a big fake one, for reasons you are about to see.

## Translating or lying?

Here people get nervous, and the instinct is right. If you make your work sound bigger, aren't you lying a little? Isn't everyone?

A feeling can't answer that. Honest people undersell. Reckless people oversell. Both feel reasonable. So use a test instead.

Picture an interviewer reading your bullet. They say the four words they always say: "Tell me more about that." Then ask yourself one cold question.

```text
Do I have ten minutes of real detail?

  what the problem looked like
  what I tried first
  what I chose instead, and why
  what it cost
  what I would do differently
```

If yes, you translated. The bullet is true, and you just made it findable. If no, you inflated. Cut it, or lower the claim until you can defend it. That is the **ten-minute test**. No agonizing needed.

## The test on Sam

Sam's bullet says "cache-aside layer, invalidated on every booking." That means Sam kept a ready copy of the class list in fast storage, and threw the copy away whenever someone booked.

The interviewer asks for more. Sam has ten easy minutes. Why throw the copy away on every booking, instead of letting it expire after thirty seconds? Because a stale count sells a seat that doesn't exist. A member standing in the gym with a booking for a full class is worse than a slightly slower page. Sam lived that decision. It defends itself.

Now the inflated version, next to the truth.

```text
the claim      "Architected a distributed, highly available booking
                platform serving millions of requests."
the truth      eleven gyms
the question   "What was your peak traffic, and how did you measure it?"
the interview  over in about nine seconds
```

## Inflating loses twice

Forget ethics for a moment. Inflating is still a bad plan.

| | A weak bullet | An inflated bullet |
|---|---|---|
| Where it fails | Quietly, in an inbox | In front of a person, on a call |
| When | Before anyone hopes | After their hopes went up |
| What it costs you | Nothing | A memory, in an industry where people talk |

An interview is built to dig into your biggest claims. An inflated bullet hands them the exact question you can't answer. Translation has no such risk. Every word holds, because you did the thing.

## Your own skill is invisible to you

There is a quieter reason people never climb the ladder. It isn't laziness, and it isn't modesty. Your own skill is invisible to you.

Sam looks at the caching work and thinks, "I just added caching. Everybody does that." But most developers don't. And most who do can't say why they threw the copy away instead of letting it expire. They copied a snippet. Sam made a real choice between correct and fast, and can defend it for ten minutes.

Anything you understand deeply feels obvious. You can't remember not knowing it. That feeling does not mean the work was ordinary. It means you learned it so well that you forgot it was hard. So every skilled person describes their own work too small.

The cure is not confidence. It is a short routine. Never ask, "Was this impressive?" You are the worst judge of that. Ask three plain questions instead.

```text
1. What problem was in front of me?
2. What did I decide, and what did I decide against?
3. What was different afterward?
```

Answer those, and the impressive part takes care of itself.

## See it work

Sam's whole résumé line for a year of real work reads: "Built and maintained web applications using Node.js, MongoDB, and React." That is level 1. Everything Sam knows, pressed into nothing. Now translate it, inventing not one fact.

**The double booking.** Two members tap "book" on the last spin spot in the same instant. Both requests check, both see one seat, and both write. Sam moved the check into the database, so only one write can win.

**The slow page.** The class list recalculated every class's free spots on every page load. Sam kept a ready copy in fast storage and deleted it the moment anyone booked.

**The fragile email.** Confirmations were sent inside the booking request. So the member waited for the email provider, and when the provider had a bad day, bookings failed too. Sam moved the email onto a **background queue**: a to-do list the request drops a note on and walks away from. A separate process works through it.

```text
before  "Built a gym class booking feature."
after   "Eliminated double-booking on limited-capacity classes by enforcing
         uniqueness at the database and making the booking write
         conditional, turning a silent data race into a clean, retryable
         failure for the second request."

before  "Improved page load times."
after   "Cut class-listing load from ~800ms to ~90ms with a cache-aside
         layer, invalidated on write so availability could never go stale."

before  "Set up email notifications."
after   "Moved confirmation emails to a background queue, cutting booking
         response time ~40% and isolating the booking path from
         email-provider outages."
```

Same year, same code, same Sam. The "before" lines are invisible to a search and forgettable to a person. The "after" lines hold six phrases that appear word for word in backend job posts: race condition, conditional write, cache-aside, invalidation, background queue, failure isolation. Sam can talk about every one until the interviewer stops them.

Sam didn't become senior. Sam became readable.

**A senior line shows a decision, not a task.**

## The catch

Translation has three limits.

**It can't make a skill you don't have.** If you followed a tutorial and changed the colors, there is no ten-minute answer inside you. No sentence will create one. The test will tell you so, and you should believe it. The fix is not better wording. The fix is to go and build the thing. This book makes real skill visible. It can't make the skill.

**The wrong name is worse than no name.** The exact word cuts both ways. Say you call your background queue "event sourcing" because it sounds more impressive. The first person who knows what event sourcing means will mark you as a bluffer. They will be right, and they will remember. Use the name for what you actually did. If you don't know what your pattern is called, spend twenty minutes finding out. You will be able to defend the right name forever.

**Don't max out every bullet.** Six level-4 sentences in a row, dense with terms, are tiring to read. They look like trying too hard, and that makes a reader suspicious. A real résumé breathes. A few sharp bullets carry the weight, with plainer lines around them. You are writing for a person with tired eyes, not filling a quota.

## Your rep

Bank your first true bullet. This file is the raw material for your résumé, your profile and your interview stories. You are not writing an exercise. You are writing the source everything else is built from.

1. Open `campaign/baseline.md` from your last rep. Look at the words you marked as missing. If you really did one of those things, pick that piece of work. If not, pick the real work you are proudest of.
2. Create `campaign/bullets.md`.
3. Write the **before**: the line as you would have written it yesterday. Don't clean it up.
4. Answer the three plain questions in normal sentences, with no résumé voice. What problem was in front of me? What did I decide, and what did I decide against? What was different afterward?
5. Find the **name**. What does the industry call the pattern you used? If you don't know, look it up. The lookup is part of the rep.
6. Write the **after**: one line with the name, the problem and what changed. Use a number only if you measured it.
7. Run the ten-minute test in writing. Write the follow-up question an interviewer would ask. Under it, list what you tried, what you chose, the trade-off and what you would change. If you can't fill ten minutes, lower the claim until you can. Rewrite a weak bullet. Don't delete it.
8. At the top of the file, write your count: `banked: 1/3`. When you have another sitting, bank two more from two other pieces of work. The résumé uses three.

Here is the shape, with Sam's work as the example.

```markdown
# Bullets
banked: 1/3

## Gym booking: double booking
Before: Built a gym class booking feature.
Problem: two members could book the last spot at the same instant.
Decided: let the database allow only one booking per spot. Decided against locking the whole class.
After that: the second request fails cleanly and can retry.
Name: race condition; uniqueness constraint; conditional write.
After: Eliminated double-booking on limited-capacity classes with a uniqueness constraint and conditional writes.
Ten minutes: "How did you know it was happening?" / tried: check then write / chose: ... / trade-off: ... / would change: ...
```

**Done when:** `campaign/bullets.md` holds at least one bullet with its before, its three answers, its name, its after and its ten-minute notes, and the top of the file shows your count out of three.

## Lock it in

**A senior line shows a decision, not a task.** A bullet earns "senior" when it names the pattern, the problem and what changed. The line between translating and lying is not a feeling. It is whether you have ten minutes of real detail when someone says, "Tell me more."

This closes the second row of the table: work that sounded like homework now has one true line that sounds like the work you really did.

Next up: two builders come to quote for your kitchen. The first says, "Twenty years. Best in town. Ask anyone." The second takes out a phone and shows you twenty photos. You can't verify either one. You still know who you would hire. What can a stranger who can't call your references open, alone, to trust you?
