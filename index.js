import express from "express";
import bodyParser from "body-parser";
import crypto from "crypto";
import { log } from "console";
import { type } from "os";

const app = express();
const PORT = process.env.PORT || 3000;

//dummy data
const strings = [
	{
		id: "94b4087035c47dc5ec70499327758a792a6a4db132313a67143ec61dc489c33f",
		value: "string to analyze",
		properties: {
			length: 17,
			is_palindrome: false,
			unique_characters: 12,
			word_count: 3,
			sha256_hash:
				"94b4087035c47dc5ec70499327758a792a6a4db132313a67143ec61dc489c33f",
			character_frequency_map: {
				s: 1,
				t: 2,
				r: 1,
				i: 1,
				n: 2,
				g: 1,
				o: 1,
				a: 2,
				l: 1,
				y: 1,
				z: 1,
				e: 1,
			},
		},
		created_at: "2025-10-22T00:39:41.048Z",
	},
	{
		id: "c35d1c83389a9f3d3b801e528e6a9e72df1f6ad787e7df8f5c1d75d9f0dfb23c",
		value: "never odd or even",
		properties: {
			length: 17,
			is_palindrome: true,
			unique_characters: 10,
			word_count: 4,
			sha256_hash:
				"c35d1c83389a9f3d3b801e528e6a9e72df1f6ad787e7df8f5c1d75d9f0dfb23c",
			character_frequency_map: {
				n: 3,
				e: 3,
				v: 2,
				r: 2,
				o: 2,
				d: 2,
			},
		},
		created_at: "2025-10-22T00:40:11.219Z",
	},
	{
		id: "ed82b373cbf10f1a543f5b25f3e448ae15cfa7e59f6c8e02af7f4a1eeb29df16",
		value: "hello world",
		properties: {
			length: 11,
			is_palindrome: false,
			unique_characters: 8,
			word_count: 2,
			sha256_hash:
				"ed82b373cbf10f1a543f5b25f3e448ae15cfa7e59f6c8e02af7f4a1eeb29df16",
			character_frequency_map: {
				h: 1,
				e: 1,
				l: 3,
				o: 2,
				w: 1,
				r: 1,
				d: 1,
			},
		},
		created_at: "2025-10-22T00:40:55.503Z",
	},
];

//middleware
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

//routes

//create/analyze string
app.post("/strings", (req, res) => {
	const value = req.body?.value;
	if (!value) {
		res
			.status(400)
			.json({ message: 'Invalid request body or missing "value" field' });
		return;
	} else if (typeof value !== "string") {
		res
			.status(422)
			.json({ message: 'Invalid data type for "value" (must be string)' });
	} else if (strings.some((string) => string.value === value)) {
		res.status(409).json({ message: "String already exists in the system" });
	} else {
		//analyzation skizzy

		const id = crypto.createHash("sha256").update(value).digest("hex");
		const sha256_hash = id;
		const length = value.length;
		const reducedValue = value.toLowerCase().replace(/[^a-z0-9]/g, "");
		const is_palindrome =
			reducedValue === reducedValue.split("").reverse().join("");
		const characters = reducedValue.split("");
		const unique_characters = [...new Set(characters)].length;
		const word_count = value.split(" ").length;
		const character_frequency_map = characters.reduce((acc, cur) => {
			acc[cur] = (acc[cur] || 0) + 1;
			return acc;
		}, {});
		const created_at = new Date().toISOString();

		const response = {
			id,
			value,
			properties: {
				length,
				is_palindrome,
				unique_characters,
				word_count,
				sha256_hash,
				character_frequency_map,
			},
			created_at,
		};
		strings.push(response);
		res.status(201).json(response);
	}
});

//get all strings with filtering
app.get("/strings", (req, res) => {
	const {
		is_palindrome,
		min_length,
		max_length,
		word_count,
		contains_character,
	} = req.query;

	let results = [...strings];

	//type validationn ways
	if (
		(is_palindrome !== undefined &&
			!["true", "false"].includes(is_palindrome.toLowerCase())) ||
		(min_length !== undefined && isNaN(Number(min_length))) ||
		(max_length !== undefined && isNaN(Number(max_length))) ||
		(word_count !== undefined && isNaN(Number(word_count))) ||
		(contains_character !== undefined && typeof contains_character !== "string")
	) {
		return res.status(400).json({
			message: "Invalid query parameter values or types",
		});
	}
	//filtering RIP
	if (is_palindrome !== undefined) {
		results = results.filter(
			(string) => string.properties.is_palindrome === is_palindrome
		);
	}
	if (min_length !== undefined) {
		results = results.filter(
			(string) => string.properties.length >= Number(min_length)
		);
	}
	if (max_length !== undefined) {
		results = results.filter(
			(string) => string.properties.length <= Number(max_length)
		);
	}
	if (word_count !== undefined) {
		results = results.filter(
			(string) => string.properties.word_count === Number(word_count)
		);
	}
	if (contains_character !== undefined) {
		results = results.filter((string) =>
			string.value.toLowerCase().includes(contains_character.toLowerCase())
		);
	}

	res.status(200).json({ data: results });
});

//natural language filtering
app.get("/strings/filter-by-natural-language", (req, res) => {
	const { query } = req.query;
	if (!query) {
		return res
			.status(400)
			.json({ message: "Unable to parse natural language query" });
	}
	const lowerQuery = query.toLowerCase();
	let parseFilters = {};

	//parsing RIP

	//palindrome
	if (lowerQuery.includes("palindromic") || lowerQuery.includes("palindrome")) {
		parseFilters.is_palindrome = true;
	}
	if (lowerQuery.includes("not palindromic")) {
		parseFilters.is_palindrome = false;
	}

	//word count

	function parseWordCount(query) {
		const words = query.split(" ");
		const numberWords = {
			single: 1,
			one: 1,
			two: 2,
			double: 2,
			three: 3,
			triple: 3,
			four: 4,
			quadruple: 4,
			five: 5,
			six: 6,
			seven: 7,
			eight: 8,
			nine: 9,
			ten: 10,
			eleven: 11,
			twelve: 12,
			thirteen: 13,
			fourteen: 14,
			fifteen: 15,
			sixteen: 16,
			seventeen: 17,
			eighteen: 18,
			nineteen: 19,
			twenty: 20,
		};
		for (let i = 0; i < words.length; i++) {
			const current = words[i];
			const next = words[i + 1];

			if (next === "word" || next === "words") {
				if (!isNaN(Number(current))) {
					return Number(current);
				}
				if (numberWords[current]) {
					return numberWords[current];
				}
			}
		}
		return undefined;
	}
	parseFilters.word_count = parseWordCount(lowerQuery);

	//length
	function parseLength(query, keyword) {
		const words = query.split(" ");
		const numberWords = {
			single: 1,
			one: 1,
			two: 2,
			double: 2,
			three: 3,
			triple: 3,
			four: 4,
			quadruple: 4,
			five: 5,
			six: 6,
			seven: 7,
			eight: 8,
			nine: 9,
			ten: 10,
			eleven: 11,
			twelve: 12,
			thirteen: 13,
			fourteen: 14,
			fifteen: 15,
			sixteen: 16,
			seventeen: 17,
			eighteen: 18,
			nineteen: 19,
			twenty: 20,
		};

		for (let i = 0; i < words.length; i++) {
			const current = words[i];
			const number = words[i + 2]; //longer than or shorter than, so it gotta skip two spaces

			if (current === keyword) {
				if (!isNaN(Number(number))) {
					return Number(number);
				}
				if (numberWords[number]) {
					return numberWords[number];
				}
			}
		}
		return undefined;
	}
	parseFilters.max_length = parseLength(lowerQuery, "shorter");

	parseFilters.min_length = parseLength(lowerQuery, "longer");

	//containing specific character
	function parseContainsCharacter(query) {
		const words = query.split(" ");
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

	parseFilters.contains_character = parseContainsCharacter(lowerQuery);

	//logical check
	if (
		parseFilters.min_length &&
		parseFilters.max_length &&
		parseFilters.min_length > parseFilters.max_length
	) {
		return res.status(422).json({
			message: "Query parsed but resulted in conflicting filters",
		});
	}

	const hasFilters = Object.values(parseFilters).some(
		(value) => value !== undefined && value !== null
	);
	if (!hasFilters) {
		return res
			.status(400)
			.json({ message: "Unable to parse natural language query" });
	}

	let results = [...strings];

	if (parseFilters.is_palindrome !== undefined) {
		results = results.filter(
			(str) => str.properties.is_palindrome === parseFilters.is_palindrome
		);
	}
	if (parseFilters.word_count !== undefined) {
		results = results.filter(
			(str) => str.properties.word_count === parseFilters.word_count
		);
	}
	if (parseFilters.min_length !== undefined) {
		results = results.filter(
			(str) => str.properties.length >= parseFilters.min_length
		);
	}
	if (parseFilters.max_length !== undefined) {
		results = results.filter(
			(str) => str.properties.length <= parseFilters.max_length
		);
	}
	if (parseFilters.contains_character !== undefined) {
		results = results.filter((str) =>
			str.value
				.toLowerCase()
				.includes(parseFilters.contains_character.toLowerCase())
		);
	}

	return res.status(200).json({
		data: results,
		count: results.length,
		interpreted_query: {
			original: query,
			parsed_filters: parseFilters,
		},
	});
});

//get specific string
app.get("/strings/:value", (req, res) => {
	const { value } = req.params;

	const stringObj = strings.find((string) => string.value === value);

	if (!stringObj) {
		res.status(404).json({ message: "String does not exist in the system" });
	}
	res.status(200).json(stringObj);
});
//had to move this here due to route conflicts

//delete string
app.delete("/strings/:string_value", (req, res) => {
	const { string_value } = req.params;

	const index = strings.findIndex((string) => string.value === string_value);
	if (index === -1) {
		return res
			.status(404)
			.json({ message: "String does not exist in the system" });
	}
	strings.splice(index, 1);

	return res.status(204).send();
});

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
