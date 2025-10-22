// dummy parsedFilters for testing
let parsedFilters = {};

// function you provided, slightly adjusted to return the value for testing
function parseContainsCharacter(query) {
	const words = query.toLowerCase().split(" ");
	const letterPositionMap = {
		// vowels
		"first vowel": "a",
		"second vowel": "e",
		"third vowel": "i",
		"fourth vowel": "o",
		"fifth vowel": "u",

		// consonants
		"first consonant": "b",
		"second consonant": "c",
		"third consonant": "d",
		"fourth consonant": "f",
		"fifth consonant": "g",
		"sixth consonant": "h",
		"seventh consonant": "j",
		"eighth consonant": "k",
		"ninth consonant": "l",
		"tenth consonant": "m",
		"eleventh consonant": "n",
		"twelfth consonant": "p",
		"thirteenth consonant": "q",
		"fourteenth consonant": "r",
		"fifteenth consonant": "s",
		"sixteenth consonant": "t",
		"seventeenth consonant": "v",
		"eighteenth consonant": "w",
		"nineteenth consonant": "x",
		"twentieth consonant": "y",
		"twenty-first consonant": "z",
	};
	if (words.includes("contain") || words.includes("contains")) {
		for (let i = 0; i < words.length; i++) {
			const current = words[i];
			const nextWord = i + 1 < words.length ? words[i + 1] : null; //contains x
			const nextTwoWord = i + 3 < words.length ? words[i + 3] : null; //contain the letter x
			const nextPhrase1 =
				i + 3 < words.length ? words.slice(i + 2, i + 4).join(" ") : null; //contain the first vowel
			const nextPhrase2 =
				i + 2 < words.length ? words.slice(i + 1, i + 3).join(" ") : null; //contains first vowel
			if (current === "contain" || current === "contains") {
				if (nextPhrase1 && letterPositionMap[nextPhrase1]) {
					return letterPositionMap[nextPhrase1];
				}
				if (nextPhrase2 && letterPositionMap[nextPhrase2]) {
					return letterPositionMap[nextPhrase2];
				}
				if (nextWord === "the" && words[i + 2] === "letter" && nextTwoWord) {
					return nextTwoWord;
				}
				if (nextWord && nextWord.length === 1) {
					return nextWord;
				}
			}
		}
	}
	if (words.includes("containing")) {
		for (let i = 0; i < words.length; i++) {
			const current = words[i];
			const nextWord = i + 1 < words.length ? words[i + 1] : null;
			const nextTwoWords = i + 2 < words.length ? words[i + 2] : null;
			const nextPhrase =
				i + 3 < words.length ? words.slice(i + 2, i + 4).join(" ") : null;
			const fourthWord = i + 3 < words.length ? words[i + 3] : null;

			if (current === "containing") {
				if (nextPhrase && letterPositionMap[nextPhrase]) {
					return letterPositionMap[nextPhrase];
				}
				if (nextWord === "the" && nextTwoWords === "letter" && fourthWord) {
					return fourthWord;
				}
				if (nextWord && nextWord.length === 1) {
					return nextWord;
				}
			}
		}
	}
}

const tests = [
	"palindromic strings that contain the first vowel",
	"strings containing the letter z",
	"strings that contain b",
	"strings that contains second vowel",
	"random text containing a",
	"contain the third consonant",
	"containing the fourth vowel",
];

for (const t of tests) {
	console.log(`${t} ->`, parseContainsCharacter(t));
}
