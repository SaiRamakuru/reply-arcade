const F = ["bear", "cat", "dog", "rabbit", "mouse", "pig", "lion", "fox", "panda"];
module.exports = () => [
 ...F.flatMap(f => [`Let the ${f} hear.`, `Let the ${f} sleep.`]),
 "A loud sound goes far.",
 "A loud sound is a big shake.",
 "A soft sound does not go far.",
 "A soft sound is a little shake.",
 "Big shakes make loud sounds.",
 "Good. Now the next star.",
 "Listen to this tap.",
 "Listen. Which drum makes this sound?",
 "Not too soft, and not too loud.",
 "One friend heard it, and one friend slept.",
 "Tap the drum. Hop the rice to the star.",
 "That drum shakes less. The sound is louder.",
 "That drum shakes more. The sound is softer.",
 "That was too loud. It woke a friend up.",
 "The rice did not reach the star. Tap harder.",
 "The rice hopped past the star. Tap softer.",
 "This drum has the same size shake.",
 "Too soft. The sound did not get there.",
 "Yes. Now which drum makes this sound?"
];
