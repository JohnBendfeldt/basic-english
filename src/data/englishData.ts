/**
 * English language curriculum data for basicenglish.school and basicenglish.academy
 * Comprehensive beginner foundation: Alphabet & Phonics, Essential Phrases, Numbers, and Core Vocabulary.
 */
import { AlphabetItem, PhraseItem, AppData } from '../types/index';

// English alphabet (A-Z) with phonics sounds and beginner vocabulary
const alphabet: AlphabetItem[] = [
  {
    letter: 'A',
    pronunciation: '/eɪ/ & /æ/',
    example: 'as in Apple, Acorn',
    word: 'Apple',
    meaning: 'Noun: A sweet round fruit',
    icon: '🍎'
  },
  {
    letter: 'B',
    pronunciation: '/biː/',
    example: 'as in Book, Boy',
    word: 'Book',
    meaning: 'Noun: Pages with words to read',
    icon: '📖'
  },
  {
    letter: 'C',
    pronunciation: '/siː/ & /k/',
    example: 'as in Cat, City',
    word: 'Cat',
    meaning: 'Noun: A small furry pet',
    icon: '🐱'
  },
  {
    letter: 'D',
    pronunciation: '/diː/',
    example: 'as in Dog, Door',
    word: 'Dog',
    meaning: 'Noun: A friendly loyal pet',
    icon: '🐶'
  },
  {
    letter: 'E',
    pronunciation: '/iː/ & /ɛ/',
    example: 'as in Eat, Egg',
    word: 'Egg',
    meaning: 'Noun: Breakfast food from birds',
    icon: '🥚'
  },
  {
    letter: 'F',
    pronunciation: '/ɛf/',
    example: 'as in Friend, Fish',
    word: 'Fish',
    meaning: 'Noun: Animal that swims in water',
    icon: '🐟'
  },
  {
    letter: 'G',
    pronunciation: '/dʒiː/ & /ɡ/',
    example: 'as in Good, Giraffe',
    word: 'Good',
    meaning: 'Nice, well, or fine',
    icon: '👍'
  },
  {
    letter: 'H',
    pronunciation: '/eɪtʃ/',
    example: 'as in House, Hello',
    word: 'House',
    meaning: 'A home where people live',
    icon: '🏠'
  },
  {
    letter: 'I',
    pronunciation: '/aɪ/ & /ɪ/',
    example: 'as in Ice, Igloo',
    word: 'Ice',
    meaning: 'Very cold frozen water',
    icon: '🧊'
  },
  {
    letter: 'J',
    pronunciation: '/dʒeɪ/',
    example: 'as in Juice, Job',
    word: 'Juice',
    meaning: 'Sweet drink made from fruit',
    icon: '🧃'
  },
  {
    letter: 'K',
    pronunciation: '/keɪ/',
    example: 'as in Key, Kitchen',
    word: 'Key',
    meaning: 'Small tool that opens a door',
    icon: '🔑'
  },
  {
    letter: 'L',
    pronunciation: '/ɛl/',
    example: 'as in Light, Love',
    word: 'Light',
    meaning: 'What lets you see (sun or lamp)',
    icon: '💡'
  },
  {
    letter: 'M',
    pronunciation: '/ɛm/',
    example: 'as in Mother, Milk',
    word: 'Milk',
    meaning: 'White drink from cows',
    icon: '🥛'
  },
  {
    letter: 'N',
    pronunciation: '/ɛn/',
    example: 'as in Name, Night',
    word: 'Name',
    meaning: 'What a person is called',
    icon: '🏷️'
  },
  {
    letter: 'O',
    pronunciation: '/oʊ/ & /ɒ/',
    example: 'as in Open, Octopus',
    word: 'Orange',
    meaning: 'Sweet round fruit (also a color)',
    icon: '🍊'
  },
  {
    letter: 'P',
    pronunciation: '/piː/',
    example: 'as in Please, Pen',
    word: 'Pen',
    meaning: 'Tool used to write with ink',
    icon: '🖊️'
  },
  {
    letter: 'Q',
    pronunciation: '/kjuː/',
    example: 'as in Quiet, Question',
    word: 'Quiet',
    meaning: 'Soft, calm, with little noise',
    icon: '🤫'
  },
  {
    letter: 'R',
    pronunciation: '/ɑːr/',
    example: 'as in Rain, Road',
    word: 'Road',
    meaning: 'Street where cars drive',
    icon: '🛣️'
  },
  {
    letter: 'S',
    pronunciation: '/ɛs/',
    example: 'as in School, Sun',
    word: 'School',
    meaning: 'Place where students learn',
    icon: '🏫'
  },
  {
    letter: 'T',
    pronunciation: '/tiː/',
    example: 'as in Time, Tea',
    word: 'Tea',
    meaning: 'Hot or iced drink made from leaves',
    icon: '🍵'
  },
  {
    letter: 'U',
    pronunciation: '/juː/ & /ʌ/',
    example: 'as in Uniform, Umbrella',
    word: 'Umbrella',
    meaning: 'Keeps you dry in the rain',
    icon: '☂️'
  },
  {
    letter: 'V',
    pronunciation: '/viː/',
    example: 'as in Voice, Vacation',
    word: 'Voice',
    meaning: 'Sound you make when you speak',
    icon: '🗣️'
  },
  {
    letter: 'W',
    pronunciation: '/ˈdʌbəl.juː/',
    example: 'as in Water, Window',
    word: 'Water',
    meaning: 'Clear drink from rain, rivers, or taps',
    icon: '💧'
  },
  {
    letter: 'X',
    pronunciation: '/ɛks/',
    example: 'as in X-ray, Box',
    word: 'X-ray',
    meaning: 'Doctor photo that shows bones',
    icon: '🩻'
  },
  {
    letter: 'Y',
    pronunciation: '/waɪ/',
    example: 'as in Yes, Yellow',
    word: 'Yellow',
    meaning: 'Bright color of the sun',
    icon: '💛'
  },
  {
    letter: 'Z',
    pronunciation: '/zɛd/ or /ziː/',
    example: 'as in Zoo, Zero',
    word: 'Zero',
    meaning: 'The number 0 (nothing)',
    icon: '0️⃣'
  }
];

// Essential everyday English phrases
const basicPhrases: PhraseItem[] = [
  // Greetings & Introductions
  {
    phrase: 'Hello',
    meaning: 'Friendly greeting any time of day',
    pronunciation: '/həˈloʊ/ (heh-LOH)',
    icon: '👋'
  },
  {
    phrase: 'Good morning',
    meaning: 'Friendly hello in the morning (before 12:00 PM)',
    pronunciation: '/ɡʊd ˈmɔːrnɪŋ/ (good MOR-ning)',
    icon: '🌅'
  },
  {
    phrase: 'Good afternoon',
    meaning: 'Friendly hello after 12:00 PM',
    pronunciation: '/ɡʊd ˌæftərˈnuːn/ (good af-ter-NOON)',
    icon: '☀️'
  },
  {
    phrase: 'Good evening',
    meaning: 'Friendly hello in the evening (after 6:00 PM)',
    pronunciation: '/ɡʊd ˈiːvnɪŋ/ (good EEV-ning)',
    icon: '🌆'
  },
  {
    phrase: 'How are you?',
    meaning: 'Friendly question: Are you doing well?',
    pronunciation: '/haʊ ɑːr juː/ (how ar yoo)',
    icon: '😊'
  },
  {
    phrase: 'Nice to meet you',
    meaning: 'Said when meeting someone for the first time',
    pronunciation: '/naɪs tuː miːt juː/ (nys to meet yoo)',
    icon: '🤝'
  },
  {
    phrase: 'What is your name?',
    meaning: 'Asking someone for their name',
    pronunciation: '/wʌt ɪz jʊər neɪm/ (wuht iz yor naym)',
    icon: '❓'
  },
  {
    phrase: 'My name is...',
    meaning: 'Telling someone your name',
    pronunciation: '/maɪ neɪm ɪz/ (my naym iz)',
    icon: '🏷️'
  },
  {
    phrase: 'Goodbye',
    meaning: 'Said when leaving someone',
    pronunciation: '/ɡʊdˈbaɪ/ (good-BY)',
    icon: '👋'
  },
  {
    phrase: 'Have a great day',
    meaning: 'Friendly wish when saying goodbye',
    pronunciation: '/hæv ə ɡreɪt deɪ/ (hav a grayt day)',
    icon: '🌟'
  },

  // Polite Essentials
  {
    phrase: 'Please',
    meaning: 'Polite word used when asking for something',
    pronunciation: '/pliːz/ (pleez)',
    icon: '🙏'
  },
  {
    phrase: 'Thank you very much',
    meaning: 'Saying a big thanks to someone',
    pronunciation: '/θæŋk juː ˈvɛri mʌtʃ/ (thank yoo veh-ree much)',
    icon: '💖'
  },
  {
    phrase: 'You are welcome',
    meaning: 'Polite reply after someone says thank you',
    pronunciation: '/juː ɑːr ˈwɛlkəm/ (yoo ar WEL-kum)',
    icon: '🤗'
  },
  {
    phrase: 'Excuse me',
    meaning: 'Polite way to get attention or pass by',
    pronunciation: '/ɪkˈskjuːz miː/ (ik-SKYOOZ mee)',
    icon: '🙋'
  },
  {
    phrase: 'I am sorry',
    meaning: 'Saying you made a mistake or bumped into someone',
    pronunciation: '/aɪ æm ˈsɒri/ (eye am SAH-ree)',
    icon: '🙇'
  },
  {
    phrase: 'Yes',
    meaning: 'Agreeing (opposite of no)',
    pronunciation: '/jɛs/ (yes)',
    icon: '✅'
  },
  {
    phrase: 'No',
    meaning: 'Saying not right or refusing (opposite of yes)',
    pronunciation: '/noʊ/ (noh)',
    icon: '❌'
  },

  // Travel & Directions
  {
    phrase: 'Where is the restroom?',
    meaning: 'Asking where the bathroom or toilet is',
    pronunciation: '/wɛər ɪz ðə ˈrɛstruːm/ (wear iz the REST-room)',
    icon: '🚻'
  },
  {
    phrase: 'Where is the bus stop?',
    meaning: 'Asking where to catch the bus',
    pronunciation: '/wɛər ɪz ðə bʌs stɒp/ (wear iz the bus stop)',
    icon: '🚏'
  },
  {
    phrase: 'How do I get to the airport?',
    meaning: 'Asking the way to the airport',
    pronunciation: '/haʊ duː aɪ ɡɛt tuː ði ˈɛərpɔːrt/ (how doo eye get to the AIR-port)',
    icon: '✈️'
  },
  {
    phrase: 'Is it far from here?',
    meaning: 'Asking if a place is a long way away',
    pronunciation: '/ɪz ɪt fɑːr frʌm hɪər/ (iz it far from heer)',
    icon: '🗺️'
  },

  // Dining & Ordering
  {
    phrase: 'Can I have the check, please?',
    meaning: 'Asking for the bill at a restaurant',
    pronunciation: '/kæn aɪ hæv ðə tʃɛk pliːz/ (kan eye hav the chek pleez)',
    icon: '🧾'
  },
  {
    phrase: 'I would like a coffee, please',
    meaning: 'Ordering a coffee at a café',
    pronunciation: '/aɪ wʊd laɪk ə ˈkɒfi pliːz/ (eye wood lyk a KAW-fee pleez)',
    icon: '☕'
  },
  {
    phrase: 'A bottle of water, please',
    meaning: 'Ordering a bottle of drinking water',
    pronunciation: '/ə ˈbɒtəl ʌv ˈwɔːtər pliːz/ (a BAH-tul uv WAH-ter pleez)',
    icon: '💧'
  },
  {
    phrase: 'How much does this cost?',
    meaning: 'Asking the price of something in a shop',
    pronunciation: '/haʊ mʌtʃ dʌz ðɪs kɒst/ (how much duz this kawst)',
    icon: '🏷️'
  },

  // Communication & Assistance
  {
    phrase: 'Do you speak English?',
    meaning: 'Asking if someone knows English',
    pronunciation: '/duː juː spiːk ˈɪŋɡlɪʃ/ (doo yoo speek ING-glish)',
    icon: '🗣️'
  },
  {
    phrase: 'Could you speak slower, please?',
    meaning: 'Asking someone to talk more slowly',
    pronunciation: '/kʊd juː spiːk ˈsloʊər pliːz/ (kood yoo speek SLOH-er pleez)',
    icon: '🐢'
  },
  {
    phrase: 'I do not understand',
    meaning: 'Saying that something is not clear to you',
    pronunciation: '/aɪ duː nɒt ˌʌndərˈstænd/ (eye doo not un-der-STAND)',
    icon: '🤔'
  },
  {
    phrase: 'Could you repeat that, please?',
    meaning: 'Asking someone to say it one more time',
    pronunciation: '/kʊd juː rɪˈpiːt ðæt pliːz/ (kood yoo ree-PEET that pleez)',
    icon: '🔁'
  },
  {
    phrase: 'Can you help me?',
    meaning: 'Asking someone to help you',
    pronunciation: '/kæn juː hɛlp miː/ (kan yoo help mee)',
    icon: '🆘'
  }
];

// English numbers & time
const numbers: PhraseItem[] = [
  { phrase: 'Zero', meaning: '0', pronunciation: '/ˈzɪəroʊ/ (ZEE-roh)', icon: '0️⃣' },
  { phrase: 'One', meaning: '1', pronunciation: '/wʌn/ (wun)', icon: '1️⃣' },
  { phrase: 'Two', meaning: '2', pronunciation: '/tuː/ (too)', icon: '2️⃣' },
  { phrase: 'Three', meaning: '3', pronunciation: '/θriː/ (three)', icon: '3️⃣' },
  { phrase: 'Four', meaning: '4', pronunciation: '/fɔːr/ (for)', icon: '4️⃣' },
  { phrase: 'Five', meaning: '5', pronunciation: '/faɪv/ (fyv)', icon: '5️⃣' },
  { phrase: 'Six', meaning: '6', pronunciation: '/sɪks/ (siks)', icon: '6️⃣' },
  { phrase: 'Seven', meaning: '7', pronunciation: '/ˈsɛvən/ (SEH-vun)', icon: '7️⃣' },
  { phrase: 'Eight', meaning: '8', pronunciation: '/eɪt/ (ayt)', icon: '8️⃣' },
  { phrase: 'Nine', meaning: '9', pronunciation: '/naɪn/ (nyn)', icon: '9️⃣' },
  { phrase: 'Ten', meaning: '10', pronunciation: '/tɛn/ (ten)', icon: '🔟' },
  { phrase: 'Eleven', meaning: '11', pronunciation: '/ɪˈlɛvən/ (ee-LEV-un)', icon: '1️⃣1️⃣' },
  { phrase: 'Twelve', meaning: '12 (a dozen)', pronunciation: '/twɛlv/ (twelv)', icon: '1️⃣2️⃣' },
  { phrase: 'Thirteen', meaning: '13', pronunciation: '/ˌθɜːrˈtiːn/ (ther-TEEN)', icon: '1️⃣3️⃣' },
  { phrase: 'Fourteen', meaning: '14', pronunciation: '/ˌfɔːrˈtiːn/ (for-TEEN)', icon: '1️⃣4️⃣' },
  { phrase: 'Fifteen', meaning: '15', pronunciation: '/ˌfɪfˈtiːn/ (fif-TEEN)', icon: '1️⃣5️⃣' },
  { phrase: 'Sixteen', meaning: '16', pronunciation: '/ˌsɪksˈtiːn/ (siks-TEEN)', icon: '1️⃣6️⃣' },
  { phrase: 'Seventeen', meaning: '17', pronunciation: '/ˌsɛvənˈtiːn/ (sev-un-TEEN)', icon: '1️⃣7️⃣' },
  { phrase: 'Eighteen', meaning: '18', pronunciation: '/ˌeɪˈtiːn/ (ay-TEEN)', icon: '1️⃣8️⃣' },
  { phrase: 'Nineteen', meaning: '19', pronunciation: '/ˌnaɪnˈtiːn/ (nyn-TEEN)', icon: '1️⃣9️⃣' },
  { phrase: 'Twenty', meaning: '20', pronunciation: '/ˈtwɛnti/ (TWEN-tee)', icon: '2️⃣0️⃣' },
  { phrase: 'Thirty', meaning: '30', pronunciation: '/ˈθɜːrti/ (THER-tee)', icon: '3️⃣0️⃣' },
  { phrase: 'Forty', meaning: '40', pronunciation: '/ˈfɔːrti/ (FOR-tee)', icon: '4️⃣0️⃣' },
  { phrase: 'Fifty', meaning: '50', pronunciation: '/ˈfɪfti/ (FIF-tee)', icon: '5️⃣0️⃣' },
  { phrase: 'Sixty', meaning: '60', pronunciation: '/ˈsɪksti/ (SIKS-tee)', icon: '6️⃣0️⃣' },
  { phrase: 'Seventy', meaning: '70', pronunciation: '/ˈsɛvənti/ (SEV-un-tee)', icon: '7️⃣0️⃣' },
  { phrase: 'Eighty', meaning: '80', pronunciation: '/ˈeɪti/ (AY-tee)', icon: '8️⃣0️⃣' },
  { phrase: 'Ninety', meaning: '90', pronunciation: '/ˈnaɪnti/ (NYN-tee)', icon: '9️⃣0️⃣' },
  { phrase: 'One hundred', meaning: '100', pronunciation: '/wʌn ˈhʌndrəd/ (wun HUN-dred)', icon: '💯' },
  { phrase: 'One thousand', meaning: '1,000', pronunciation: '/wʌn ˈθaʊzənd/ (wun THOW-zund)', icon: '🔢' },
  { phrase: 'What time is it?', meaning: 'Asking what the time is now', pronunciation: '/wʌt taɪm ɪz ɪt/ (wuht tym iz it)', icon: '⏰' },
  { phrase: 'Two o\'clock', meaning: '2:00 (two sharp)', pronunciation: '/tuː əˈklɒk/ (too uh-KLOK)', icon: '🕑' },
  { phrase: 'Half past two', meaning: '2:30 (two thirty)', pronunciation: '/hæf pæst tuː/ (haf past too)', icon: '🕝' },
  { phrase: 'Quarter to three', meaning: '2:45 (two forty-five)', pronunciation: '/ˈkwɔːrtər tuː θriː/ (KWOR-ter to three)', icon: '🕒' }
];

// High-frequency core vocabulary (Oxford 3000 beginner selection)
const commonWords: PhraseItem[] = [
  // Food & Drink
  { phrase: 'Water', meaning: 'Clear drink you need every day', pronunciation: '/ˈwɔːtər/ (WAH-ter)', icon: '💧' },
  { phrase: 'Bread', meaning: 'Baked food for toast or sandwiches', pronunciation: '/brɛd/ (bred)', icon: '🍞' },
  { phrase: 'Coffee', meaning: 'Hot dark morning drink', pronunciation: '/ˈkɒfi/ (KAW-fee)', icon: '☕' },
  { phrase: 'Tea', meaning: 'Hot or iced drink made from leaves', pronunciation: '/tiː/ (tee)', icon: '🍵' },
  { phrase: 'Food', meaning: 'Things you eat', pronunciation: '/fuːd/ (food)', icon: '🍲' },
  { phrase: 'Breakfast', meaning: 'Morning meal (first meal of the day)', pronunciation: '/ˈbrɛkfəst/ (BREK-fust)', icon: '🍳' },
  { phrase: 'Lunch', meaning: 'Midday meal (around noon)', pronunciation: '/lʌntʃ/ (lunch)', icon: '🥪' },
  { phrase: 'Dinner', meaning: 'Evening meal (at night)', pronunciation: '/ˈdɪnər/ (DIN-er)', icon: '🍽️' },
  { phrase: 'Restaurant', meaning: 'Place where you sit and eat meals', pronunciation: '/ˈrɛstərɒnt/ (RES-tuh-rahnt)', icon: '🍴' },

  // Places & Travel
  { phrase: 'Airport', meaning: 'Place where airplanes take off and land', pronunciation: '/ˈɛərpɔːrt/ (AIR-port)', icon: '✈️' },
  { phrase: 'Hotel', meaning: 'Place with rooms where travelers sleep', pronunciation: '/hoʊˈtɛl/ (hoh-TEL)', icon: '🏨' },
  { phrase: 'Station', meaning: 'Place where trains or buses stop', pronunciation: '/ˈsteɪʃən/ (STAY-shun)', icon: '🚉' },
  { phrase: 'Hospital', meaning: 'Place where doctors help sick people', pronunciation: '/ˈhɒspɪtəl/ (HAHS-pi-tul)', icon: '🏥' },
  { phrase: 'Pharmacy', meaning: 'Shop where you buy medicine', pronunciation: '/ˈfɑːrməsi/ (FAR-muh-see)', icon: '💊' },
  { phrase: 'Supermarket', meaning: 'Big store where you buy food', pronunciation: '/ˈsuːpərˌmɑːrkɪt/ (SOO-per-mar-kit)', icon: '🛒' },
  { phrase: 'Bank', meaning: 'Place where people keep or get money', pronunciation: '/bæŋk/ (bank)', icon: '🏦' },
  { phrase: 'City', meaning: 'Big town with many streets and people', pronunciation: '/ˈsɪti/ (SIT-ee)', icon: '🏙️' },

  // People & Family
  { phrase: 'Family', meaning: 'Parents, children, and close relatives', pronunciation: '/ˈfæməli/ (FAM-uh-lee)', icon: '👨‍👩‍👧' },
  { phrase: 'Friend', meaning: 'Person you like and spend time with', pronunciation: '/frɛnd/ (frend)', icon: '🤝' },
  { phrase: 'Mother', meaning: 'Mom (female parent)', pronunciation: '/ˈmʌðər/ (MUH-ther)', icon: '👩' },
  { phrase: 'Father', meaning: 'Dad (male parent)', pronunciation: '/ˈfɑːðər/ (FAH-ther)', icon: '👨' },
  { phrase: 'Child', meaning: 'Young boy or girl (plural: children)', pronunciation: '/tʃaɪld/ (chyld)', icon: '🧒' },
  { phrase: 'Teacher', meaning: 'Person who teaches at a school', pronunciation: '/ˈtiːtʃər/ (TEE-cher)', icon: '🧑‍🏫' },
  { phrase: 'Student', meaning: 'Person who is learning in school', pronunciation: '/ˈstuːdənt/ (STOO-dent)', icon: '🎒' },

  // Objects & Everyday Essentials
  { phrase: 'Money', meaning: 'Cash or coins used to buy things', pronunciation: '/ˈmʌni/ (MUN-ee)', icon: '💵' },
  { phrase: 'Ticket', meaning: 'Pass to ride a train, bus, or see a show', pronunciation: '/ˈtɪkɪt/ (TIK-it)', icon: '🎟️' },
  { phrase: 'Passport', meaning: 'Travel ID book for crossing borders', pronunciation: '/ˈpæspɔːrt/ (PASS-port)', icon: '🛂' },
  { phrase: 'Phone', meaning: 'Device for calling and texting', pronunciation: '/foʊn/ (fohn)', icon: '📱' },
  { phrase: 'Computer', meaning: 'Laptop or desktop screen for work', pronunciation: '/kəmˈpjuːtər/ (kum-PYOO-ter)', icon: '💻' },
  { phrase: 'Book', meaning: 'Pages bound together to read', pronunciation: '/bʊk/ (book)', icon: '📖' },

  // Core Verbs / Actions
  { phrase: 'To learn', meaning: 'Action: Study and pick up a new skill', pronunciation: '/tuː lɜːrn/ (to lern)', icon: '🧠' },
  { phrase: 'To speak', meaning: 'Action: Talk or say words out loud', pronunciation: '/tuː spiːk/ (to speek)', icon: '💬' },
  { phrase: 'To eat', meaning: 'Action: Have food for a meal', pronunciation: '/tuː iːt/ (to eet)', icon: '🍴' },
  { phrase: 'To drink', meaning: 'Action: Have water, tea, or coffee', pronunciation: '/tuː drɪŋk/ (to drink)', icon: '🥤' },
  { phrase: 'To go', meaning: 'Action: Move or travel to a place', pronunciation: '/tuː ɡoʊ/ (to goh)', icon: '🚶' },
  { phrase: 'To understand', meaning: 'Action: Know what something means', pronunciation: '/tuː ˌʌndərˈstænd/ (to un-der-STAND)', icon: '💡' }
];

export const englishData: AppData = {
  alphabet,
  basicPhrases,
  numbers,
  commonWords
};

export default englishData;
