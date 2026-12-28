# Release checklist

What is left before v1.0.0. Everything here needs a phone, an account or a person.

## 1. Check on phones

Use an Android phone and an iPhone (or simulator), in light and dark mode.

- [ ] Load the sample data, and look at every tab for cut-off or overlapping text
- [ ] Complete a task on the Now card, then undo it
- [ ] Use "Not now" and check that the suggestion changes
- [ ] Save a task due in just over 2 hours, allow notifications, and check that the reminder arrives and opens the task (between 6 AM and 9 PM, because of quiet hours)
- [ ] Start a focus session, close the app, and check the timer and the ending notification
- [ ] Open a subject's past papers and look at the marks chart
- [ ] Mark a class as missed, and check the catch-up task
- [ ] Export a backup, delete all data, then restore the backup
- [ ] Set the phone's text to its largest size and open the timer, chart and forms
- [ ] Turn on TalkBack or VoiceOver, then add a task, complete it and undo

## 2. Publish the code

- [ ] Decide on the copyright line in `LICENSE`, which still names Expo's template
- [ ] Push to a public GitHub repository, and check that the Actions run passes

## 3. Build the Android APK

Needs a free [Expo account](https://expo.dev/signup).

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

The first build asks to create a project on Expo and to generate a signing key; accept both. It also adds a project id to `app.json`, which should be committed.

- [ ] Install the APK, and check the icon, splash screen and a reminder
- [ ] Attach the APK to a GitHub release, and link it from the README

The app id is `com.studyplanner.alevel`. Change it in `app.json` before any store release; it cannot be changed afterwards.

## 4. Show it

- [ ] Add screenshots in both themes and a short demo GIF to the README, using the sample data
- [ ] Test with students, and update the [case study](case-study.md)
- [ ] Tag `v1.0.0`
