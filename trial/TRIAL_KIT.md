# Garden Planner: trial kit

Goal of the trial (the Phase 1 gate): **20 gardeners use the planner for 3 weeks, and at least half are still using it in week 3.** If that happens, the planner is worth building further. If not, we learn why, cheaply.

Everything here is free: the planner is a web page, data stays on each person's phone, and the invitation goes out through WhatsApp or in person.

---

## 1. Who to invite (aim for 20)

- Friends, family, neighbours and colleagues who already keep plants (balcony, terrace, kitchen garden).
- Members of a local gardening WhatsApp or Facebook group (ask the admin first).
- Mix of: new plant owners (5 to 8), regular hobby gardeners (8 to 10), and 2 or 3 experienced gardeners.
- At least a few people with an Android phone and a few with an iPhone.

Do not collect names, numbers or emails inside the planner. Keep your own private list (name, how you know them, date invited) outside this repository.

## 2. Invitation message: English

> Hi! I am testing a small free tool for people who grow plants at home. It tells you each morning what your plants need today (water, feed, check), and changes the list with the weather where you live. It takes 1 minute a day.
>
> Would you try it for 3 weeks and tell me what you think?
>
> 1. Open this link on your phone: https://ankitvaibs.github.io/Kitchen/planner.html
> 2. Tap "Add my first plant" and add the plants you have (or try the sample plants first).
> 3. Settings: choose your city. Then Install on your phone (browser menu, "Add to Home screen") so it works like an app.
>
> It is only a trial, so things may be rough. Tell me anything that looks wrong or confusing, especially advice that does not match what you know about your plants. Thank you!

## 3. Invitation message: Hindi

> नमस्ते! मैं घर पर पौधे उगाने वालों के लिए एक छोटा, मुफ़्त टूल आज़मा रहा हूँ। यह हर सुबह बताता है कि आपके पौधों को आज क्या चाहिए (पानी, खाद, जाँच), और आपके शहर के मौसम के हिसाब से लिस्ट बदल देता है। इसमें दिन में सिर्फ़ 1 मिनट लगता है।
>
> क्या आप इसे 3 हफ़्ते आज़माकर बताएँगे कि कैसा लगा?
>
> 1. अपने फ़ोन में यह लिंक खोलें: https://ankitvaibs.github.io/Kitchen/planner.html
> 2. "Add my first plant" दबाकर अपने पौधे जोड़ें (या पहले नमूने के पौधे देखें)।
> 3. Settings में अपना शहर चुनें। फिर ब्राउज़र मेनू से "Add to Home screen" करें, ताकि यह ऐप की तरह चले।
>
> यह सिर्फ़ ट्रायल है, इसलिए कुछ चीज़ें कच्ची हो सकती हैं। कुछ भी गलत या उलझा हुआ लगे, खासकर अगर सलाह आपके अनुभव से मेल न खाए, तो मुझे ज़रूर बताएँ। धन्यवाद!

## 4. Check-ins

Keep each message short. One question at a time is easier to answer than a form.

**Day 1** (after they join)
> Did it open fine, and could you add your plants? Anything confusing?

**Day 3**
> Did today's list make sense? Was there anything it told you to do that you would not do?

**End of week 1**
> Did you do any of the tasks? Which one was most useful, and which one was useless?

**End of week 2**
> Did you open it on most days? If you skipped days, what got in the way?

**End of week 3** (the main one)
> Three quick questions: (1) Will you keep using it? Yes / maybe / no. (2) What one thing would make it better? (3) Would you tell a friend with plants about it? Also, please send me the "usage report" from Settings (it has no names).

## 5. How to ask for the usage report

In the planner: **Settings, "Help us improve", "Show my usage report", "Copy the report"**, then paste it into WhatsApp. It contains only counts: first day, number of visits, days with an action, plants, tasks done, snoozed, problems logged, whether a city is set and whether it is installed. No names, plant nicknames or zones.

## 6. How to read a report

| Line | What it tells you |
|---|---|
| `opened N times` | Interest. Many opens with few tasks done means the list is not useful or is hard to act on. |
| `Days with an action` | The honest number. Out of 21 days, 10 or more means a real habit. |
| `Tasks done` vs `snoozed` | Many snoozes means the timing or the advice feels wrong. |
| `Plants now` vs `added` | If plants were added then removed, people are experimenting. |
| `Notes and problems logged` | Whether people use the planner as a diary, which is a sign of stickiness. |
| `City set` | Without a city there is no weather, which is the main selling point. |
| `Installed` | Installed users are far more likely to keep going. |

**Passing the gate:** at least 10 of 20 people have 8 or more active days, and at least 10 report a week-3 "yes" or "maybe, probably".

Keep a simple table (private, outside the repository): person, phone type, report date, opens, active days, tasks done, week-3 answer, one-line feedback.

## 7. Questions worth asking in a short chat (5 minutes)

- What did you do the first morning you opened it?
- When did you last water your plants before this? Did the planner change that?
- Was there a day it told you something different from what you would have done? Who was right?
- What do you do now when a plant looks sick? Would you log it here?
- What would you pay for, if anything? (Do not offer a price. Listen.)
- Would a short Hindi version help you or someone in your family?

## 8. Care-advice review (important, do it first)

The planner's advice is general and has not yet been reviewed by an expert. Before inviting many people, ask **one local gardener or a nursery owner** to read `trial/CARE_REVIEW.md` (it lists what the planner says for each of the 14 plants) and mark OK / Change / Remove. Give them 30 to 45 minutes, and offer something small to say thanks (tea, a plant).

What to do with their answers:

1. Fix every "Remove" and "Change" in `care-data.js` (numbers and sentences are all in one place).
2. If two experts disagree, keep the more careful advice.
3. Never add spray doses or product names. Keep "follow the label".

## 9. Things to watch, and to tell the owner honestly

- **Weather service:** Open-Meteo's free plan is for non-commercial use. Fine for this trial. Check its terms before charging anyone.
- **Phones:** automated tests cover a phone-sized screen and offline use, but not real phones. Expect small surprises on older Android phones and on iPhone (install steps differ: Safari, Share, "Add to Home Screen").
- **Data lives on the phone.** If someone clears their browser data or changes phone, their plants are gone unless they used Settings, Backup. Remind people once.
- **Reminders:** the daily reminder is a calendar entry, not a push notification. Many people may forget to open the planner; this is exactly what the trial measures.
- **Advice, not rules:** the planner says "trust what you see in your plants". Keep it that way.

## 10. After 3 weeks

1. Count the gate numbers (section 6).
2. Write down the top 5 complaints and the top 3 loved things.
3. Fix the top complaints, thank everyone, and share what you changed.
4. Decide with the owner: improve and invite more, change direction, or stop.
