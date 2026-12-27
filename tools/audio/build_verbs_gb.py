"""Record what 動詞變化 plays with the British voice: verb forms and whole sentences.

They go into audio/words-gb/ like every other word. See README.md in this folder
for the setup. Run from the repository root:

    python tools/audio/build_verbs_gb.py [text ...]

With no text it records only what has no file yet.
"""
import json
import subprocess
import sys

from build_words import ROOT, save, slug
from build_words_gb import OUT, Recorder

# The verb, where the spelling has two readings, as in SPOKEN of build_words_gb.py.
VERB_SPOKEN = {
    "closes": "clozes",
    "lives": "livs",
    "They read a book every night.": "They reed a book every night.",
}
# (text, seed) for a recording that needs another take, as in TAKES.
VERB_TAKES = {
    "begun": ("begun.", 2),
    "believes": ("Believes!", 5),
    "bought": ("bought.", 3),
    "buys": ("Buys!", 4),
    "combed": ("combed.", 1),
    "combing": ("Combing!", 5),
    "draws": ("drawz.", 10),
    "drove": ("drove.", 2),
    "drunk": ("drunk.", 1),
    "drying": ("drying.", 1),
    "filming": ("filming.", 1),
    "gave": ("gave.", 1),
    "grew": ("groo.", 5),
    "grow": ("grow.", 1),
    "grown": ("Grown!", 4),
    "knew": ("knew.", 1),
    "laughed": ("laughed.", 1),
    "lived": ("lived.", 3),
    "phoned": ("phoned.", 2),
    "picks": ("picks.", 2),
    "raced": ("raced.", 1),
    "rains": ("rains.", 1),
    "remembered": ("remembered.", 1),
    "remembers": ("remembers.", 1),
    "ridden": ("rid den.", 8),
    "rides": ("rides.", 1),
    "riding": ("Riding!", 4),
    "sang": ("sang.", 3),
    "saw": ("Saw!", 7),
    "skied": ("Skied!", 8),
    "sledged": ("sledjd.", 7),
    "sledging": ("Sledging!", 4),
    "snowed": ("snowed.", 1),
    "swum": ("swum.", 1),
    "talked": ("talked.", 1),
    "thanked": ("thanked.", 1),
    "threw": ("threw.", 1),
    "thrown": ("Thrown!", 5),
    "throws": ("throws.", 1),
    "tidied": ("Tidied!", 4),
    "After lunch, the children have a short sleep at the after-school class.": ("After lunch, the children have a short sleep at the after-school class.", 4),
    "After the class, the teacher cuts some fruit for the children.": ("After the class, the teacher cuts some fruit for the children.", 6),
    "Anna coloured a picture yesterday.": ("Anna coloured a picture yesterday.", 1),
    "Anna listened to music last night.": ("Anna listened to music last night.", 4),
    "At first, Vicky whispered because she was afraid.": ("At first, Vicky whispered because she was afraid.", 4),
    "At last, the van stopped in front of the school.": ("At last, the van stopped in front of the school.", 4),
    "Ben sledges down the hill every winter.": ("Ben sledges down the hill every winter.", 1),
    "But first, she gave them a question about the pizza.": ("But first, she gave them a question about the pizza.", 4),
    "But last Friday, the van was late.": ("But last Friday, the van was late.", 4),
    "Dad is drying the plates now.": ("Dad is drying the plates now.", 3),
    "Every Friday, Sam goes to the STEM room with his friends.": ("Every Friday, Sam goes to the STEM room with his friends.", 4),
    "Every Wednesday, the children study English at three o'clock.": ("Every Wednesday, the children study English at three o'clock.", 4),
    "Everyone clapped when she got to the last page.": ("Everyone clapped when she got to the last page.", 4),
    "Everyone got the same number of pieces, and they were very happy.": ("Everyone got the same number of pieces, and they were very happy.", 4),
    "He finished his maths ten minutes ago, and now he is bored.": ("He finished his maths ten minutes ago, and now he is bored.", 4),
    "Jack is helping his dad now.": ("Jack is helping his dad now.", 1),
    "Jane answered quickly, and she was right.": ("Jane answered quickly, and she was right.", 4),
    "Jane often looks at the clock because she wants her snack.": ("Jane often looks at the clock because she wants her snack.", 4),
    "Kim usually sleeps next to the window with her blue blanket.": ("Kim usually sleeps next to the window with her blue blanket.", 5),
    "Last Friday was different.": ("Last Friday was different.", 4),
    "Look, Tom is drawing a robot on his homework!": ("Look, Tom is drawing a robot on his homework!", 4),
    "Lucy agrees with Dad.": ("Lucy agrees with Dad.", 1),
    "Maths is the last class on Fridays, and everyone is hungry.": ("Maths is the last class on Fridays, and everyone is hungry.", 4),
    "My cousin is emailing me now.": ("My cousin is emailing me now.", 1),
    "Nick kicked the ball last Sunday.": ("Nick kicked the ball last Sunday.", 1),
    "Nobody could hear her, so she started again.": ("Nobody could hear her, so she started again.", 4),
    "Now he is cleaning the page with a rubber.": ("Now he is cleaning the page with a rubber.", 4),
    "Now they are inventing a robot with very long arms!": ("Now they are inventing a robot with very long arms!", 4),
    "On Wednesdays and Fridays, school finishes after lunch.": ("On Wednesdays and Fridays, school finishes after lunch.", 4),
    "Paul swims in the sea every summer.": ("Paul swims in the sea every summer.", 1),
    "Sam designed the bridge, and Daisy found some strong boxes.": ("Sam designed the bridge, and Daisy found some strong boxes.", 4),
    "Sam is writing his new words in a notebook.": ("Sam is writing his new words in a notebook.", 4),
    "She is singing the new song with a big smile!": ("She is singing the new song with a big smile!", 4),
    "She is smiling because she has a piece of cake for him!": ("She is smiling because she has a piece of cake for him!", 4),
    "The bus turned left here an hour ago.": ("The bus turned left here an hour ago.", 2),
    "The children eat their free school lunch in the classroom.": ("The children eat their free school lunch in the classroom.", 4),
    "The dog is fetching the ball now.": ("The dog is fetching the ball now.", 1),
    "The driver always waits next to the school door.": ("The driver always waits next to the school door.", 4),
    "The driver said sorry and gave everyone a sweet.": ("The driver said sorry and gave everyone a sweet.", 4),
    "The pirate searched for gold last night.": ("The pirate searched for gold last night.", 8),
    "The teacher bought a big pizza, and it was still hot.": ("The teacher bought a big pizza, and it was still hot.", 4),
    "The teacher isn't angry because the robot is very funny.": ("The teacher isn't angry because the robot is very funny.", 4),
    "Their teacher teaches them with songs, games and funny pictures.": ("Their teacher teaches them with songs, games and funny pictures.", 4),
    "Their teacher was very happy and took a photo.": ("Their teacher was very happy and took a photo.", 4),
    "Then a yellow van from the after-school class fetches them.": ("Then a yellow van from the after-school class fetches them.", 4),
    "Then the toy car crossed the bridge, and it didn't fall.": ("Then the toy car crossed the bridge, and it didn't fall.", 4),
    "There were six children and twelve pieces of pizza.": ("There were six children and twelve pieces of pizza.", 4),
    "They glued the boxes together, but the bridge broke.": ("They glued the boxes together, but the bridge broke.", 4),
    "They hurried into the van, and soon everyone was laughing.": ("They hurried into the van, and soon everyone was laughing.", 4),
    "They make cars, bridges and robots with paper and old boxes.": ("They make cars, bridges and robots with paper and old boxes.", 4),
    "This time, her voice was loud and clear.": ("This time, her voice was loud and clear.", 4),
    "Today is Wednesday again, and Vicky isn't afraid.": ("Today is Wednesday again, and Vicky isn't afraid.", 4),
    "Today is Wednesday, and the room is very quiet.": ("Today is Wednesday, and the room is very quiet.", 4),
    "Vicky enjoys the games, but she is a little shy.": ("Vicky enjoys the games, but she is a little shy.", 4),
    "Vicky practised the piano last night.": ("Vicky practised the piano last night.", 1),
    "When they wake up, the teacher helps them with their homework.": ("When they wake up, the teacher helps them with their homework.", 4),
    "Yesterday, he tried to draw a dragon, but it looked like a cat.": ("Yesterday, he tried to draw a dragon, but it looked like a cat.", 4),
}


def default_take(text):
    spoken = VERB_SPOKEN.get(text, text)
    return spoken if spoken[-1] in ".!?" else spoken + ".", 0


def main():
    listed = json.loads(subprocess.run(["node", str(ROOT / "tools/audio/list_verb_audio.js")], capture_output=True, check=True, text=True).stdout)
    texts = listed["words"] + listed["sentences"]
    todo = sys.argv[1:] or [text for text in texts if not (OUT / f"{slug(text)}.mp3").exists()]
    unknown = set(todo) - set(texts)
    if unknown:
        sys.exit(f"Not played by the app: {sorted(unknown)}")
    recorder = Recorder()
    for text in todo:
        save(recorder.record(text, VERB_TAKES.get(text) or default_take(text)), OUT / f"{slug(text)}.mp3")
        print(text, flush=True)


if __name__ == "__main__":
    main()
