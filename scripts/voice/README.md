# Question voices

`.github/workflows/voice.yml` gives every published question a voice: question, four options, right answer, by one male teacher in English, Hindi, Gujarati and Marathi.

1. `run.py` asks the MockExam App plugin (1.2.0 or newer) which questions have no voice, with the same `SRO_DEPLOY_KEY` as the website update.
2. `words.py` turns the text into spoken words (years, numbers, units). Questions with a formula, a table or a picture are left out.
3. `voice.py` records each part (Supertonic 3, runs on the machine itself), and a speech reader (Omnilingual ASR) listens to it. A clip it cannot follow is made again; if it stays unclear, the question gets no voice.
4. The MP3 goes back to the plugin. It has frames of 120 bytes at 40 kbit/s, so a place in the file is a time; the app joins several questions into one sound.

Which exams get a voice is set in wp-admin, MockExam App > Voice. A corrected question is recorded again by itself.
Licences: Supertonic code MIT, model OpenRAIL-M; Omnilingual ASR Apache-2.0; sherpa-onnx Apache-2.0.
