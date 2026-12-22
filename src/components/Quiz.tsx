import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FaCheck, FaTimes, FaTrophy, FaRedo, FaCheckCircle, FaTimesCircle, FaStar, FaGraduationCap, FaVolumeUp } from 'react-icons/fa';
import PronunciationButton from './PronunciationButton';
import { ProgressService } from '../services/progressService';
import { MASTERY_THRESHOLD } from '../types/progress';
import { speak } from '../utils/speech';
import { scrollToTop } from '../utils/useModalAccessibility';

const renderClozeText = (text: string): React.ReactNode => {
  if (!text || !text.includes('_')) return text;
  const parts = text.split(/(_{1,})/g);
  return parts.map((part, idx) => {
    if (/^_+$/.test(part)) {
      return (
        <React.Fragment key={idx}>
          <span aria-hidden="true">{part}</span>
          <span className="visually-hidden"> blank </span>
        </React.Fragment>
      );
    }
    return part;
  });
};

const renderLeadingEmojiBadge = (badge: string): React.ReactNode => {
  const spaceIdx = badge.indexOf(' ');
  if (spaceIdx <= 0) return badge;
  return (
    <>
      <span aria-hidden="true">{badge.slice(0, spaceIdx + 1)}</span>
      {badge.slice(spaceIdx + 1)}
    </>
  );
};

// Define interfaces for the data structure
interface AlphabetItem {
  character?: string;
  letter?: string;
  pronunciation: string;
  example?: string;
  word?: string;
  meaning?: string;
}

interface PhraseItem {
  phrase?: string;
  meaning?: string;
  pronunciation?: string;
}

interface QuizProps {
  data: {
    alphabet?: AlphabetItem[];
    basicPhrases?: PhraseItem[];
    numbers?: PhraseItem[];
    commonWords?: PhraseItem[];
    [key: string]: any;
  };
}

type QuizCategoryFilter = 'all' | 'alphabet' | 'basicPhrases' | 'commonWords' | 'numbers';

const QUIZ_CATEGORIES: { id: QuizCategoryFilter; label: string; icon: string }[] = [
  { id: 'all', label: 'All Topics', icon: '🌟' },
  { id: 'alphabet', label: 'Alphabet', icon: '🔤' },
  { id: 'basicPhrases', label: 'Phrases', icon: '💬' },
  { id: 'commonWords', label: 'Words', icon: '📝' },
  { id: 'numbers', label: 'Numbers & Time', icon: '🔢' },
];

interface QuestionDef {
  item: AlphabetItem | PhraseItem;
  isPrimaryDirection: boolean;
  id: string;
  wordId: string;
  category: string;
}

interface MissedWord {
  prompt: string;
  answer: string;
  userAnswer: string;
  category: string;
  target?: string;
}

export interface DialogueData {
  speakerA: string;
  speakerBPrefix: string;
  missingWord: string;
  clozeDisplay: string;
  speakerBSuffix?: string;
  contextHint?: string;
}

// Conversational real-life dialogues for English Phrases
const CONVERSATIONAL_DIALOGUES: Record<string, {
  speakerA: string;
  speakerBPrefix: string;
  missingWord: string;
  speakerBSuffix?: string;
  contextHint?: string;
}> = {
  'hello': {
    speakerA: 'Good morning! Welcome to Basic English.',
    speakerBPrefix: '',
    missingWord: 'Hello',
    speakerBSuffix: ', thank you!',
    contextHint: 'Friendly greeting'
  },
  'good morning': {
    speakerA: 'Rise and shine, the clock says 8:00 AM!',
    speakerBPrefix: 'Good',
    missingWord: 'morning',
    speakerBSuffix: '!',
    contextHint: 'Morning greeting (before 12 PM)'
  },
  'good afternoon': {
    speakerA: 'Welcome everyone, it is 1:30 PM.',
    speakerBPrefix: 'Good',
    missingWord: 'afternoon',
    speakerBSuffix: '!',
    contextHint: 'Afternoon greeting (12 PM to 5 PM)'
  },
  'good evening': {
    speakerA: 'Welcome to our dinner event at 7:00 PM.',
    speakerBPrefix: 'Good',
    missingWord: 'evening',
    speakerBSuffix: '!',
    contextHint: 'Evening greeting (after 6 PM)'
  },
  'how are you': {
    speakerA: 'Hi Sarah, wonderful to see you today!',
    speakerBPrefix: 'How are',
    missingWord: 'you',
    speakerBSuffix: '?',
    contextHint: 'Asking about someone\'s well-being'
  },
  'nice to meet you': {
    speakerA: 'Hello, I am Alex from Toronto.',
    speakerBPrefix: 'Nice to meet',
    missingWord: 'you',
    speakerBSuffix: '!',
    contextHint: 'Meeting someone for the first time'
  },
  'what is your name': {
    speakerA: 'Hi! I am new in class today.',
    speakerBPrefix: 'What is your',
    missingWord: 'name',
    speakerBSuffix: '?',
    contextHint: 'Asking someone\'s name'
  },
  'my name is': {
    speakerA: 'Hello! What is your name?',
    speakerBPrefix: 'My name',
    missingWord: 'is',
    speakerBSuffix: ' Alex.',
    contextHint: 'Introducing yourself'
  },
  'goodbye': {
    speakerA: 'It was great talking to you. See you tomorrow!',
    speakerBPrefix: '',
    missingWord: 'Goodbye',
    speakerBSuffix: ', take care!',
    contextHint: 'Farewell'
  },
  'have a great day': {
    speakerA: 'I am heading out for work now.',
    speakerBPrefix: 'Have a great',
    missingWord: 'day',
    speakerBSuffix: '!',
    contextHint: 'Warm closing remark'
  },
  'please': {
    speakerA: 'Can I get you something to drink?',
    speakerBPrefix: 'A glass of water,',
    missingWord: 'please',
    speakerBSuffix: '.',
    contextHint: 'Essential courtesy word'
  },
  'thank you very much': {
    speakerA: 'Here are the flight tickets and boarding passes.',
    speakerBPrefix: 'Thank you very',
    missingWord: 'much',
    speakerBSuffix: '!',
    contextHint: 'Expressing sincere gratitude'
  },
  'you are welcome': {
    speakerA: 'Thank you so much for your kind help!',
    speakerBPrefix: 'You are',
    missingWord: 'welcome',
    speakerBSuffix: '!',
    contextHint: 'Polite reply to thank you'
  },
  'excuse me': {
    speakerA: '(Someone is standing directly in front of the door)',
    speakerBPrefix: 'Excuse',
    missingWord: 'me',
    speakerBSuffix: ', may I pass, please?',
    contextHint: 'Getting attention politely or passing by'
  },
  'i am sorry': {
    speakerA: 'Oh, you accidentally bumped my shoulder!',
    speakerBPrefix: 'I am so',
    missingWord: 'sorry',
    speakerBSuffix: '!',
    contextHint: 'Apologizing for an accident'
  },
  'yes': {
    speakerA: 'Would you like milk and sugar in your tea?',
    speakerBPrefix: '',
    missingWord: 'Yes',
    speakerBSuffix: ', please!',
    contextHint: 'Affirmative response'
  },
  'no': {
    speakerA: 'Do you need any extra plastic bags today?',
    speakerBPrefix: '',
    missingWord: 'No',
    speakerBSuffix: ', thank you.',
    contextHint: 'Negative response'
  },
  'where is the restroom': {
    speakerA: '(At a restaurant or café after lunch)',
    speakerBPrefix: 'Excuse me, where is the',
    missingWord: 'restroom',
    speakerBSuffix: '?',
    contextHint: 'Asking for the toilet / bathroom'
  },
  'where is the bus stop': {
    speakerA: 'I need to catch bus #42 to the train station.',
    speakerBPrefix: 'Excuse me, where is the bus',
    missingWord: 'stop',
    speakerBSuffix: '?',
    contextHint: 'Asking for public transit'
  },
  'how do i get to the airport': {
    speakerA: 'My flight boards in two hours!',
    speakerBPrefix: 'How do I get to the',
    missingWord: 'airport',
    speakerBSuffix: '?',
    contextHint: 'Asking for directions to the airport'
  },
  'is it far from here': {
    speakerA: 'The city art museum is over on 8th Street.',
    speakerBPrefix: 'Is it far',
    missingWord: 'from',
    speakerBSuffix: ' here?',
    contextHint: 'Inquiring about walking distance'
  },
  'can i have the check please': {
    speakerA: 'Server: Did you enjoy your meal this evening?',
    speakerBPrefix: 'Yes, can I have the',
    missingWord: 'check',
    speakerBSuffix: ', please?',
    contextHint: 'Asking for the restaurant bill'
  },
  'i would like a coffee please': {
    speakerA: 'Barista: Welcome to the café! What can I make for you?',
    speakerBPrefix: 'I would like a',
    missingWord: 'coffee',
    speakerBSuffix: ', please.',
    contextHint: 'Ordering a beverage at a café'
  },
  'a bottle of water please': {
    speakerA: 'Flight attendant: Would you like a beverage?',
    speakerBPrefix: 'A bottle of',
    missingWord: 'water',
    speakerBSuffix: ', please.',
    contextHint: 'Ordering bottled water'
  },
  'how much does this cost': {
    speakerA: 'Shopper holding a jacket with no price tag.',
    speakerBPrefix: 'Excuse me, how much does this',
    missingWord: 'cost',
    speakerBSuffix: '?',
    contextHint: 'Asking the price of an item'
  },
  'do you speak english': {
    speakerA: 'Traveler arriving at a train station in Europe.',
    speakerBPrefix: 'Pardon me, do you speak',
    missingWord: 'English',
    speakerBSuffix: '?',
    contextHint: 'Asking if someone speaks English'
  },
  'could you speak slower please': {
    speakerA: 'The tour guide is talking very rapidly.',
    speakerBPrefix: 'Could you speak',
    missingWord: 'slower',
    speakerBSuffix: ', please?',
    contextHint: 'Requesting slower speech'
  },
  'i do not understand': {
    speakerA: 'The transit announcement was muffled.',
    speakerBPrefix: 'I am sorry, I do not',
    missingWord: 'understand',
    speakerBSuffix: '.',
    contextHint: 'Asking for clarification'
  },
  'could you repeat that please': {
    speakerA: 'A loud train just passed by while you were speaking.',
    speakerBPrefix: 'Could you repeat that,',
    missingWord: 'please',
    speakerBSuffix: '?',
    contextHint: 'Asking someone to say something again'
  },
  'can you help me': {
    speakerA: 'You are struggling to lift your heavy suitcase.',
    speakerBPrefix: 'Excuse me, can you',
    missingWord: 'help',
    speakerBSuffix: ' me?',
    contextHint: 'Asking for assistance'
  }
};

const findDialogue = (phrase: string) => {
  const norm = phrase.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?'"]/g, ' ').replace(/\s+/g, ' ').trim();
  if (Object.prototype.hasOwnProperty.call(CONVERSATIONAL_DIALOGUES, norm)) {
    return CONVERSATIONAL_DIALOGUES[norm];
  }
  for (const [key, val] of Object.entries(CONVERSATIONAL_DIALOGUES)) {
    if (norm.includes(key) || key.includes(norm)) {
      return val;
    }
  }
  return null;
};

const getAudioCategory = (questionType: string): 'alphabet' | 'phrases' | 'numbers' | 'words' | 'examples' => {
  switch (questionType) {
    case 'alphabet':
      return 'alphabet';
    case 'basicPhrases':
      return 'phrases';
    case 'numbers':
      return 'numbers';
    case 'commonWords':
      return 'words';
    default:
      return questionType as any;
  }
};

export const levenshteinDistance = (rawA: string, rawB: string): number => {
  const MAX_LEN = 250;
  const a = rawA.length > MAX_LEN ? rawA.slice(0, MAX_LEN) : rawA;
  const b = rawB.length > MAX_LEN ? rawB.slice(0, MAX_LEN) : rawB;
  if (a.length < b.length) return levenshteinDistance(b, a);
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = new Array<number>(b.length + 1);
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
};

const Quiz: React.FC<QuizProps> = ({ data }) => {
  // Active topic filter (persisted across sessions)
  const [activeCategory, setActiveCategory] = useState<QuizCategoryFilter>(() => {
    try {
      const saved = localStorage.getItem('english_quiz_category');
      if (saved === 'all' || saved === 'alphabet' || saved === 'basicPhrases' || saved === 'commonWords' || saved === 'numbers') {
        return saved;
      }
    } catch {
      // ignore storage errors in restricted contexts
    }
    return 'all';
  });

  // Session Goal: 5, 10, or 20 questions (persisted across sessions)
  const [sessionGoal, setSessionGoal] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('english_quiz_goal');
      if (saved) {
        const num = parseInt(saved, 10);
        if ([5, 10, 20].includes(num)) return num;
      }
    } catch {
      // ignore storage errors in restricted contexts
    }
    return 10;
  });

  // Mastered words tracking (masteryLevel >= MASTERY_THRESHOLD)
  const [masteredWordIds, setMasteredWordIds] = useState<Set<string>>(new Set());
  const masteredWordIdsRef = useRef<Set<string>>(new Set());
  const [isWordJustMastered, setIsWordJustMastered] = useState(false);

  const isQuestionMastered = useCallback(
    (q: { id?: string; wordId?: string }, masteredSet: Set<string>) =>
      (q.wordId ? masteredSet.has(q.wordId) : false) || (q.id ? masteredSet.has(q.id) : false),
    []
  );

  // Current session tracking
  const [sessionIndex, setSessionIndex] = useState(1);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  const [missedInSession, setMissedInSession] = useState<MissedWord[]>([]);

  // Current question state
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isOverridden, setIsOverridden] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [questionNonce, setQuestionNonce] = useState(0);
  const correctSoundRef = useRef<HTMLAudioElement | null>(null);
  const incorrectSoundRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [_lastInput, setLastInput] = useState('');
  const lastWordAttemptPromiseRef = useRef<Promise<unknown> | null>(null);
  const lastAutoPlayedKeyRef = useRef<string | null>(null);
  const suppressAutoInputFocusRef = useRef(false);

  // Ref to track questions asked in current rotation
  const askedQuestionsRef = useRef<Set<string>>(new Set());

  // Ref to track session totals for background persistence
  const sessionStatsRef = useRef<{ score: number; total: number; category: string; isSaved: boolean }>({
    score: 0,
    total: 0,
    category: activeCategory === 'all' ? 'mixed' : activeCategory,
    isSaved: false
  });

  // Load mastered words on mount
  useEffect(() => {
    ProgressService.getMasteredWordIds()
      .then(ids => {
        masteredWordIdsRef.current = ids;
        setMasteredWordIds(ids);
        setCurrentQuestion((prev: any) => {
          if (prev && isQuestionMastered(prev, ids) && sessionAnswered === 0) {
            // Re-select an unmastered question immediately
            getRandomQuestion(ids);
          }
          return prev;
        });
      })
      .catch(err => console.warn('Could not load mastered word IDs:', err));
  }, [sessionAnswered, isQuestionMastered]);

  // Ensure view glides to top when quiz completes so user never misses celebration banner
  useEffect(() => {
    if (isSessionComplete) {
      scrollToTop();
    }
  }, [isSessionComplete]);

  const normalizeText = (text: string): string => {
    let mainText = text;
    const outsideParentheses = text.replace(/\s*\([^)]*\)\s*/g, "");
    if (outsideParentheses.trim()) {
      mainText = outsideParentheses;
    }
    let normalized = mainText.toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return normalized;
  };

  const normalizeEnglishPhrase = (text: string): string => {
    let s = text.toLowerCase().replace(/[\u2018\u2019]/g, "'").trim();

    // Remove text inside parentheses first (e.g. 'Hello (formal)' -> 'Hello')
    s = s.replace(/\s*\([^)]*\)\s*/g, ' ');

    // Normalize contractions
    const contractionMap: [RegExp, string][] = [
      [/\b(where's|wheres)\b/gi, 'where is'],
      [/\b(what's|whats)\b/gi, 'what is'],
      [/\b(who's|whos)\b/gi, 'who is'],
      [/\b(how's|hows)\b/gi, 'how is'],
      [/\b(that's|thats)\b/gi, 'that is'],
      [/\b(it's|its)\b/gi, 'it is'],
      [/\b(there's|theres)\b/gi, 'there is'],
      [/\b(here's|heres)\b/gi, 'here is'],
      [/\b(i'm|im)\b/gi, 'i am'],
      [/\b(i'd|id)\b/gi, 'i would'],
      [/\b(you're|youre)\b/gi, 'you are'],
      [/\b(we're|were)\b/gi, 'we are'],
      [/\b(they're|theyre)\b/gi, 'they are'],
      [/\b(don't|dont)\b/gi, 'do not'],
      [/\b(doesn't|doesnt)\b/gi, 'does not'],
      [/\b(didn't|didnt)\b/gi, 'did not'],
      [/\b(can't|cant)\b/gi, 'cannot'],
      [/\b(couldn't|couldnt)\b/gi, 'could not'],
      [/\b(wouldn't|wouldnt)\b/gi, 'would not'],
      [/\b(shouldn't|shouldnt)\b/gi, 'should not'],
      [/\b(isn't|isnt)\b/gi, 'is not'],
      [/\b(aren't|arent)\b/gi, 'are not'],
      [/\b(won't|wont)\b/gi, 'will not'],
      [/\b(i've|ive)\b/gi, 'i have'],
      [/\b(you've|youve)\b/gi, 'you have'],
      [/\b(i'll|ill)\b/gi, 'i will'],
      [/\b(you'll|youll)\b/gi, 'you will'],
      [/\bwanna\b/gi, 'want to'],
      [/\bgonna\b/gi, 'going to']
    ];

    contractionMap.forEach(([pattern, replacement]) => {
      s = s.replace(pattern, replacement);
    });

    // Strip punctuation
    s = s.replace(/[.,/#!$%^&*;:{}=\-_`~()?'"]/g, ' ').replace(/\s+/g, ' ').trim();

    // Normalize common synonyms & alternative phrasing
    const synonymMap: [RegExp, string][] = [
      [/\b(restroom|toilet|washroom|water closet|wc|lavatory)\b/gi, 'bathroom'],
      [/\b(hi|hey|greetings)\b/gi, 'hello'],
      [/\b(bye bye|bye|see you|farewell)\b/gi, 'goodbye'],
      [/\b(thanks|thank u|many thanks)\b/gi, 'thank you'],
      [/\b(you are welcome|welcome|no problem|not at all|my pleasure|do not mention it)\b/gi, 'you are welcome'],
      [/\b(pardon me|pardon|forgive me)\b/gi, 'excuse me'],
      [/\b(speak slower|talk slower|speak slowly|talk more slowly)\b/gi, 'speak more slowly'],
      [/\b(repeat please|say it again|say that again|can you repeat)\b/gi, 'please repeat'],
      [/\b(how are you doing|how are things|how is it going)\b/gi, 'how are you'],
      [/\b(how much is it|how much is this|what is the price)\b/gi, 'how much does it cost'],
      [/\b(i am hungry|i want food|i would like to eat)\b/gi, 'i want to eat'],
      [/\b(i am thirsty|i want water|i would like to drink)\b/gi, 'i want to drink'],
      [/\b(i do not understand|i do not get it)\b/gi, 'i dont understand'],
      [/\b(i am called|they call me)\b/gi, 'my name is'],
      [/\b(yeah|yep|yup)\b/gi, 'yes'],
      [/\b(nope|nah)\b/gi, 'no']
    ];

    synonymMap.forEach(([pattern, replacement]) => {
      s = s.replace(pattern, replacement);
    });

    return s.replace(/\s+/g, ' ').trim();
  };

  const ENGLISH_LETTER_ANSWERS: Record<string, string[]> = {
    A: ['a', 'ay', 'ei'],
    B: ['b', 'bee', 'bi'],
    C: ['c', 'see', 'cee', 'si'],
    D: ['d', 'dee', 'di'],
    E: ['e', 'ee'],
    F: ['f', 'ef'],
    G: ['g', 'gee', 'ji'],
    H: ['h', 'aitch', 'haitch', 'aych'],
    I: ['i', 'eye', 'ai'],
    J: ['j', 'jay'],
    K: ['k', 'kay'],
    L: ['l', 'el'],
    M: ['m', 'em'],
    N: ['n', 'en'],
    O: ['o', 'oh'],
    P: ['p', 'pee', 'pi'],
    Q: ['q', 'cue', 'kyu'],
    R: ['r', 'ar', 'are'],
    S: ['s', 'es', 'ess'],
    T: ['t', 'tee', 'ti'],
    U: ['u', 'you', 'yu'],
    V: ['v', 'vee', 'vi'],
    W: ['w', 'double u', 'double you'],
    X: ['x', 'ex'],
    Y: ['y', 'why', 'wai'],
    Z: ['z', 'zee', 'zed']
  };

  const numberEquivalents: { [key: string]: string[] } = {
    "0": ["zero"],
    "1": ["one"],
    "2": ["two"],
    "3": ["three"],
    "4": ["four"],
    "5": ["five"],
    "6": ["six"],
    "7": ["seven"],
    "8": ["eight"],
    "9": ["nine"],
    "10": ["ten"],
    "11": ["eleven"],
    "12": ["twelve"],
    "13": ["thirteen"],
    "14": ["fourteen"],
    "15": ["fifteen"],
    "16": ["sixteen"],
    "17": ["seventeen"],
    "18": ["eighteen"],
    "19": ["nineteen"],
    "20": ["twenty"],
    "30": ["thirty"],
    "40": ["forty"],
    "50": ["fifty"],
    "60": ["sixty"],
    "70": ["seventy"],
    "80": ["eighty"],
    "90": ["ninety"],
    "100": ["one hundred", "hundred"],
    "1000": ["one thousand", "thousand"]
  };

  const checkNumberEquivalence = (userAnswer: string, correctAnswer: string): boolean => {
    const cleanUser = userAnswer.replace(/,/g, '').trim();
    const cleanCorrect = correctAnswer.replace(/,/g, '').trim();
    if (cleanUser === cleanCorrect) return true;
    if (/^\d+$/.test(cleanUser)) {
      const possibleWordForms = Object.prototype.hasOwnProperty.call(numberEquivalents, cleanUser)
        ? numberEquivalents[cleanUser]
        : [];
      return possibleWordForms.some(wordForm => cleanCorrect === wordForm);
    } else {
      for (const [digit, wordForms] of Object.entries(numberEquivalents)) {
        if (wordForms.includes(cleanUser) && cleanCorrect === digit) {
          return true;
        }
      }
    }
    return false;
  };

  // Build the complete list of all curriculum questions with canonical per-word IDs
  const getAllQuestions = useCallback((): QuestionDef[] => {
    if (!data) return [];
    const questions: QuestionDef[] = [];

    if (data.alphabet && Array.isArray(data.alphabet)) {
      data.alphabet.forEach(item => {
        const char = item.character || item.letter || '';
        const wordId = `alphabet-${char}`;
        questions.push({
          item,
          isPrimaryDirection: true,
          id: `alphabet-${char}-listening`,
          wordId,
          category: 'alphabet'
        });
        questions.push({
          item,
          isPrimaryDirection: false,
          id: `alphabet-${char}-example`,
          wordId,
          category: 'alphabet'
        });
      });
    }

    const categories = ['basicPhrases', 'numbers', 'commonWords'];
    categories.forEach(cat => {
      if (data[cat] && Array.isArray(data[cat])) {
        data[cat].forEach((item: PhraseItem) => {
          const phraseText = item.phrase || '';
          const meaningText = item.meaning || '';
          const wordId = `${cat}-${phraseText}`;
          questions.push({
            item,
            isPrimaryDirection: true,
            id: `${cat}-${phraseText}-to-meaning`,
            wordId,
            category: cat
          });
          questions.push({
            item,
            isPrimaryDirection: false,
            id: `${cat}-${meaningText}-to-phrase`,
            wordId,
            category: cat
          });
        });
      }
    });

    return questions;
  }, [data]);

  const curriculumStats = useMemo(() => {
    const allQs = getAllQuestions();
    const totalSets: Record<QuizCategoryFilter, Set<string>> = {
      all: new Set(),
      alphabet: new Set(),
      basicPhrases: new Set(),
      commonWords: new Set(),
      numbers: new Set(),
    };
    const masteredSets: Record<QuizCategoryFilter, Set<string>> = {
      all: new Set(),
      alphabet: new Set(),
      basicPhrases: new Set(),
      commonWords: new Set(),
      numbers: new Set(),
    };

    for (const q of allQs) {
      const canonical = q.wordId || q.id;
      totalSets.all.add(canonical);
      if (
        q.category === 'alphabet' ||
        q.category === 'basicPhrases' ||
        q.category === 'commonWords' ||
        q.category === 'numbers'
      ) {
        totalSets[q.category].add(canonical);
      }
      if (isQuestionMastered(q, masteredWordIds)) {
        masteredSets.all.add(canonical);
        if (
          q.category === 'alphabet' ||
          q.category === 'basicPhrases' ||
          q.category === 'commonWords' ||
          q.category === 'numbers'
        ) {
          masteredSets[q.category].add(canonical);
        }
      }
    }

    return {
      all: { total: totalSets.all.size, mastered: masteredSets.all.size },
      alphabet: { total: totalSets.alphabet.size, mastered: masteredSets.alphabet.size },
      basicPhrases: { total: totalSets.basicPhrases.size, mastered: masteredSets.basicPhrases.size },
      commonWords: { total: totalSets.commonWords.size, mastered: masteredSets.commonWords.size },
      numbers: { total: totalSets.numbers.size, mastered: masteredSets.numbers.size },
    };
  }, [getAllQuestions, masteredWordIds, isQuestionMastered]);

  const activeStats = curriculumStats[activeCategory] || curriculumStats.all;
  const activeTotalWords = activeStats.total;
  const activeMasteredCount = activeStats.mastered;
  const activeRemainingToMaster = Math.max(0, activeTotalWords - activeMasteredCount);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const playAudio = useCallback((textToSpeak: string, rate: number = 0.92, category?: 'alphabet' | 'phrases' | 'numbers' | 'words' | 'examples') => {
    if (!textToSpeak) return;
    setIsPlayingAudio(true);
    try {
      speak(
        textToSpeak,
        'en-US',
        'quiz-audio-controller',
        () => setIsPlayingAudio(false),
        () => setIsPlayingAudio(false),
        { rate, category }
      );
    } catch (err) {
      setIsPlayingAudio(false);
    }
  }, []);

  // Automatically play audio once when an audio-only listening question renders
  useEffect(() => {
    if (!currentQuestion || !currentQuestion.isAudioMode || showNext || isSessionComplete) {
      return;
    }
    const textToSpeak = currentQuestion.audioText || currentQuestion.target;
    if (!textToSpeak) return;

    const playKey = `${questionNonce}-${currentQuestion.id}`;
    if (lastAutoPlayedKeyRef.current === playKey) return;
    lastAutoPlayedKeyRef.current = playKey;

    const timer = setTimeout(() => {
      playAudio(textToSpeak, 0.92, getAudioCategory(currentQuestion.type));
    }, 80);

    return () => clearTimeout(timer);
  }, [currentQuestion, questionNonce, showNext, isSessionComplete, playAudio]);

  const getRandomQuestion = useCallback((overrideMastered?: Set<string>, categoryOverride?: QuizCategoryFilter) => {
    setUserAnswer('');
    setIsCorrect(null);
    setIsOverridden(false);
    setShowNext(false);
    setIsWordJustMastered(false);
    setQuestionNonce(prev => prev + 1);

    if (!data) return;

    try {
      const allQuestions = getAllQuestions();
      if (allQuestions.length === 0) {
        setCurrentQuestion({
          type: 'dummy',
          prompt: 'No questions available',
          answer: '',
          hint: 'Please load some content first',
          target: ''
        });
        return;
      }

      const targetCategory = categoryOverride ?? activeCategory;
      const scopedQuestions = targetCategory === 'all'
        ? allQuestions
        : allQuestions.filter(q => q.category === targetCategory);
      const poolSource = scopedQuestions.length > 0 ? scopedQuestions : allQuestions;

      const activeMastered = overrideMastered || masteredWordIdsRef.current || masteredWordIds;

      // Priority 1: Unmastered (masteryLevel < MASTERY_THRESHOLD) AND not yet asked in current rotation
      let candidatePool = poolSource.filter(q =>
        !isQuestionMastered(q, activeMastered) && !askedQuestionsRef.current.has(q.id)
      );

      // Priority 2: If all unmastered were asked in this rotation, reset rotation and pick from unmastered
      if (candidatePool.length === 0) {
        askedQuestionsRef.current.clear();
        candidatePool = poolSource.filter(q => !isQuestionMastered(q, activeMastered));
      }

      // Priority 3: If all questions in scope are mastered, allow practicing mastered questions
      if (candidatePool.length === 0) {
        candidatePool = poolSource.filter(q => !askedQuestionsRef.current.has(q.id));
        if (candidatePool.length === 0) {
          askedQuestionsRef.current.clear();
          candidatePool = poolSource;
        }
      }

      const selected = candidatePool[Math.floor(Math.random() * candidatePool.length)];
      askedQuestionsRef.current.add(selected.id);

      if (selected.category === 'alphabet') {
        const item = selected.item as AlphabetItem;
        const character = (item as any).character || (item as any).letter || '';
        const pronunciation = item.pronunciation?.toString() || '';
        const example = item.example?.toString() || '';
        const itemWord = item.word?.toString().trim() || '';

        // English alphabet (A-Z)
        const exampleWords = example
          .replace(/^as in\s+/i, '')
          .split(/[,/&]/)
          .map(w => w.trim().toLowerCase())
          .filter(w => w.length > 0);

        const letterNames = ENGLISH_LETTER_ANSWERS[character.toUpperCase()] || [];
        const validAnswers: string[] = Array.from(new Set([
          character,
          character.toLowerCase(),
          ...(itemWord ? [itemWord.toLowerCase()] : []),
          ...exampleWords,
          ...letterNames,
          ...(pronunciation && !pronunciation.includes('/') ? [pronunciation.toLowerCase()] : [])
        ]));

        const charLower = character.toLowerCase();
        const candidateWords = [...(itemWord ? [itemWord.toLowerCase()] : []), ...exampleWords];
        const startingExample = candidateWords.find(w => w.startsWith(charLower));
        const primaryExample = startingExample || candidateWords[0] || 'apple';
        const startsWithChar = primaryExample.startsWith(charLower);
        let maskedExample = primaryExample;
        if (startsWithChar && primaryExample.length > 1) {
          maskedExample = `_${primaryExample.slice(1)}`;
        } else {
          const matchIdx = primaryExample.indexOf(charLower);
          if (matchIdx >= 0) {
            maskedExample = `${primaryExample.slice(0, matchIdx)}_${primaryExample.slice(matchIdx + 1)}`;
          }
        }

        if (selected.isPrimaryDirection) {
          // Phonics Listen & Identify Letter Mode (Pure audio test without revealing letter)
          setCurrentQuestion({
            type: 'alphabet',
            prompt: 'Listen to the letter',
            answer: validAnswers.join(' / '),
            hint: 'Listen carefully and type the English letter you hear:',
            target: character,
            id: selected.id,
            wordId: selected.wordId,
            badge: '🎧 Letter Listening',
            isAudioMode: true,
            audioText: character
          });
        } else {
          // Phonics Clue & Example Association Mode
          setCurrentQuestion({
            type: 'alphabet',
            prompt: pronunciation ? `Sound: ${pronunciation}` : `Word clue: ${maskedExample}`,
            answer: validAnswers.join(' / '),
            hint: startsWithChar
              ? `Which letter makes this sound or starts the word "${maskedExample}"?`
              : `Which letter makes this sound or appears in the word "${maskedExample}"?`,
            target: character,
            id: selected.id,
            wordId: selected.wordId,
            badge: '🔤 Phonics & Letter',
            audioText: character
          });
        }
      } else if (selected.category === 'numbers') {
        const item = selected.item as PhraseItem;
        const wordForm = (item.phrase || '').toString();
        const digitRaw = (item.meaning || '').toString();

        // Check if item is a clock time (e.g. "2:30", "2:00", "2:45") or a non-numeric time phrase (e.g. "What time is it?")
        const timeMatch = digitRaw.match(/\b\d{1,2}:\d{2}\b/);
        const isTimeItem = Boolean(timeMatch);
        const hasAnyDigit = /\d/.test(digitRaw);

        if (!hasAnyDigit) {
          const wordCount = wordForm.trim().split(/\s+/).length;
          const unitLabel = `${wordCount} ${wordCount === 1 ? 'word' : 'words'}`;
          if (selected.isPrimaryDirection) {
            setCurrentQuestion({
              type: selected.category,
              prompt: 'Type what you hear',
              answer: wordForm,
              hint: `Type what you hear (${unitLabel}):`,
              target: wordForm,
              id: selected.id,
              wordId: selected.wordId,
              badge: '⏰ Time Expression',
              isAudioMode: true,
              audioText: wordForm
            });
          } else {
            setCurrentQuestion({
              type: selected.category,
              prompt: digitRaw,
              answer: wordForm,
              hint: `How do you say this in English? (${unitLabel}):`,
              target: wordForm,
              id: selected.id,
              wordId: selected.wordId,
              badge: '⏰ Time Expression',
              audioText: wordForm
            });
          }
        } else {
          const digitsOnly = isTimeItem
            ? timeMatch![0]
            : (digitRaw.match(/\d[\d,]*/)?.[0]?.replace(',', '') || digitRaw);

          const words = wordForm.trim().split(/\s+/);
          const lengthHint = words.length > 1
            ? `${words.length} words`
            : `${wordForm.replace(/[^a-zA-Z]/g, '').length} letters`;

          // English numbers
          if (selected.isPrimaryDirection) {
            // Words to Digits
            const promptInstruction = isTimeItem
              ? 'Type this time in digital format (e.g. 12:00):'
              : 'Type this number in digits:';

            setCurrentQuestion({
              type: selected.category,
              prompt: wordForm,
              answer: `${digitsOnly} / ${wordForm}`,
              hint: promptInstruction,
              target: wordForm,
              id: selected.id,
              wordId: selected.wordId,
              badge: isTimeItem ? '⏰ Time & Digits' : '🔢 Digits',
              audioText: wordForm
            });
          } else {
            // Digits to English Words
            const promptInstruction = isTimeItem
              ? `Spell this time in English words (${lengthHint}):`
              : `Spell this number in English words (${lengthHint}):`;

            setCurrentQuestion({
              type: selected.category,
              prompt: digitsOnly,
              answer: `${wordForm} / ${digitsOnly}`,
              hint: promptInstruction,
              target: wordForm,
              id: selected.id,
              wordId: selected.wordId,
              badge: isTimeItem ? '⏰ Time Telling' : '🔢 Number Spelling',
              audioText: wordForm
            });
          }
        }
      } else if (selected.category === 'basicPhrases') {
        const item = selected.item as PhraseItem;
        const phrase = (item.phrase || '').toString();
        const situation = (item.meaning || '').toString();

        if (selected.isPrimaryDirection) {
          // Conversational Dialogue Cloze Completion
          const dialogue = findDialogue(phrase);
          if (dialogue) {
            const cleanMissing = dialogue.missingWord.replace(/[.,!?;:]/g, '');
            const firstLetter = cleanMissing.charAt(0);
            const slots = '_'.repeat(Math.max(1, cleanMissing.length - 1));
            const clozeDisplay = `${firstLetter}${slots}`;
            const speakerBLead = dialogue.speakerBPrefix ? `${dialogue.speakerBPrefix} ` : '';

            setCurrentQuestion({
              type: selected.category,
              prompt: `A: "${dialogue.speakerA}" | B: "${speakerBLead}${clozeDisplay}${dialogue.speakerBSuffix || ''}"`,
              answer: `${cleanMissing} / ${phrase}`,
              hint: `Complete Speaker B's reply (${cleanMissing.length} letters):`,
              target: phrase,
              id: selected.id,
              wordId: selected.wordId,
              badge: '💬 Complete the Dialogue',
              audioText: phrase,
              dialogue: {
                speakerA: dialogue.speakerA,
                speakerBPrefix: dialogue.speakerBPrefix,
                clozeDisplay,
                speakerBSuffix: dialogue.speakerBSuffix,
                missingWord: cleanMissing,
                contextHint: dialogue.contextHint
              }
            });
          } else {
            // Dynamic cloze on last word
            const words = phrase.split(' ');
            let clozePrompt = phrase;
            let clozeAnswer = phrase;
            let letterNotice = '';

            if (words.length >= 2) {
              const rawLast = words[words.length - 1];
              const cleanLast = rawLast.replace(/[.,!?;:]/g, '');
              const punctuation = rawLast.match(/[.,!?;:]+$/)?.[0] || '';
              const startWords = words.slice(0, -1).join(' ');
              const firstLetter = cleanLast.charAt(0);
              const slots = '_'.repeat(Math.max(1, cleanLast.length - 1));
              clozePrompt = `${startWords} ${firstLetter}${slots}${punctuation}`;
              clozeAnswer = `${cleanLast} / ${phrase}`;
              letterNotice = ` • ${cleanLast.length} letters`;
            }

            setCurrentQuestion({
              type: selected.category,
              prompt: clozePrompt,
              answer: clozeAnswer,
              hint: `Complete the phrase (${situation}${letterNotice}):`,
              target: phrase,
              id: selected.id,
              wordId: selected.wordId,
              badge: '💬 Complete the Phrase',
              audioText: phrase
            });
          }
        } else {
          // Listen & Type Audio Dictation Mode
          const wordCount = phrase.trim().split(/\s+/).length;
          setCurrentQuestion({
            type: selected.category,
            prompt: 'Type what you hear',
            answer: phrase,
            hint: `Type what you hear (${wordCount} ${wordCount === 1 ? 'word' : 'words'}):`,
            target: phrase,
            id: selected.id,
            wordId: selected.wordId,
            badge: '🎧 Listen & Type',
            isAudioMode: true,
            audioText: phrase
          });
        }
      } else {
        // commonWords
        const item = selected.item as PhraseItem;
        const word = (item.phrase || '').toString();
        const definition = (item.meaning || '').toString();

        const cleanWord = word.trim();
        const validTargets = [cleanWord];
        if (cleanWord.toLowerCase().startsWith('to ')) {
          validTargets.push(cleanWord.slice(3));
        }
        const targetAnswer = validTargets.join(' / ');
        const wordParts = cleanWord.split(/\s+/);
        const isMultiWord = wordParts.length > 1;
        const unitLabel = isMultiWord
          ? `${wordParts.length} words`
          : `${cleanWord.length} ${cleanWord.length === 1 ? 'letter' : 'letters'}`;

        if (selected.isPrimaryDirection) {
          // Mode: Listen & Type Audio Dictation
          setCurrentQuestion({
            type: selected.category,
            prompt: 'Type what you hear',
            answer: targetAnswer,
            hint: `Type what you hear (${unitLabel}):`,
            target: cleanWord,
            id: selected.id,
            wordId: selected.wordId,
            badge: '🎧 Listen & Type',
            isAudioMode: true,
            audioText: cleanWord
          });
        } else {
          // Mode: Meaning and First-Letter Cloze Scaffold
          const clozeHint = isMultiWord && cleanWord.toLowerCase().startsWith('to ')
            ? `To ${wordParts.slice(1).map(p => `${p.charAt(0)}${'_'.repeat(Math.max(1, p.length - 1))}`).join(' ')}`
            : `${cleanWord.charAt(0).toUpperCase()}${'_'.repeat(Math.max(1, cleanWord.length - 1))}`;
          setCurrentQuestion({
            type: selected.category,
            prompt: definition,
            answer: targetAnswer,
            hint: `What is the English word? (${clozeHint} • ${unitLabel}):`,
            target: cleanWord,
            id: selected.id,
            wordId: selected.wordId,
            badge: '📖 Vocabulary & Spelling',
            audioText: cleanWord
          });
        }
      }

      setTimeout(() => {
        if (suppressAutoInputFocusRef.current) {
          suppressAutoInputFocusRef.current = false;
          return;
        }
        if (inputRef.current) {
          inputRef.current.focus({ preventScroll: true });
        }
      }, 100);
    } catch (error) {
      console.error("Error generating question:", error);
      setCurrentQuestion({
        type: 'emergency',
        prompt: 'Hello',
        answer: 'hello',
        hint: 'How do you say this in English?',
        target: 'Hello',
        id: 'emergency-hello',
        wordId: 'emergency-hello'
      });
    }
  }, [data, getAllQuestions, masteredWordIds, activeCategory, isQuestionMastered]);

  const handleNextQuestion = useCallback(() => {
    setSessionIndex(prev => prev + 1);
    getRandomQuestion();
  }, [getRandomQuestion]);

  const handleCompleteSession = useCallback(async () => {
    setIsSessionComplete(true);
    sessionStatsRef.current.isSaved = true;
    scrollToTop();
    try {
      await ProgressService.recordQuizSession({
        category: activeCategory === 'all' ? 'mixed' : activeCategory,
        score: sessionScore,
        totalQuestions: sessionGoal,
      });
    } catch (err) {
      console.warn('Could not record completed quiz session:', err);
    }
  }, [activeCategory, sessionScore, sessionGoal]);

  const startNewQuizSession = useCallback((newGoal?: number, newCategory?: QuizCategoryFilter) => {
    scrollToTop();
    const goal = newGoal !== undefined ? newGoal : sessionGoal;
    const cat = newCategory !== undefined ? newCategory : activeCategory;
    if (newGoal !== undefined && newGoal !== sessionGoal) {
      setSessionGoal(goal);
      try {
        localStorage.setItem('english_quiz_goal', goal.toString());
      } catch {
        // Ignore storage quota/access errors
      }
    }
    if (newCategory !== undefined && newCategory !== activeCategory) {
      setActiveCategory(cat);
      try {
        localStorage.setItem('english_quiz_category', cat);
      } catch {
        // Ignore storage quota/access errors
      }
    }
    askedQuestionsRef.current.clear();
    lastAutoPlayedKeyRef.current = null;
    setSessionIndex(1);
    setSessionScore(0);
    setSessionAnswered(0);
    setMissedInSession([]);
    setIsSessionComplete(false);
    setShowNext(false);
    setUserAnswer('');
    setIsCorrect(null);
    setIsOverridden(false);
    setIsWordJustMastered(false);
    sessionStatsRef.current = {
      score: 0,
      total: 0,
      category: cat === 'all' ? 'mixed' : cat,
      isSaved: false
    };
    getRandomQuestion(undefined, cat);
  }, [sessionGoal, activeCategory, getRandomQuestion]);

  const handleCategoryChange = useCallback((cat: QuizCategoryFilter) => {
    if (isSessionComplete) {
      setActiveCategory(cat);
      try {
        localStorage.setItem('english_quiz_category', cat);
      } catch {
        // Ignore storage quota/access errors
      }
      return;
    }
    if (cat === activeCategory) return;
    startNewQuizSession(sessionGoal, cat);
  }, [isSessionComplete, activeCategory, sessionGoal, startNewQuizSession]);

  const handleCategoryTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>, fallbackIndex?: number) => {
      const tablist = e.currentTarget.getAttribute('role') === 'tablist'
        ? e.currentTarget
        : e.currentTarget.closest('[role="tablist"]');
      const tabs = tablist ? Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]')) : [];
      const focusedIndex = tabs.indexOf(document.activeElement as HTMLButtonElement);
      const activeIdx = QUIZ_CATEGORIES.findIndex(c => c.id === activeCategory);
      const currentIndex =
        focusedIndex >= 0
          ? focusedIndex
          : typeof fallbackIndex === 'number'
          ? fallbackIndex
          : Math.max(0, activeIdx);

      let nextIndex: number | null = null;
      if (e.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % QUIZ_CATEGORIES.length;
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + QUIZ_CATEGORIES.length) % QUIZ_CATEGORIES.length;
      } else if (e.key === 'Home') {
        nextIndex = 0;
      } else if (e.key === 'End') {
        nextIndex = QUIZ_CATEGORIES.length - 1;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        const nextCat = QUIZ_CATEGORIES[nextIndex];
        suppressAutoInputFocusRef.current = true;
        handleCategoryChange(nextCat.id);
        tabs[nextIndex]?.focus();
      }
    },
    [activeCategory, handleCategoryChange]
  );

  const handleGoalChange = (newGoal: number) => {
    if (newGoal === sessionGoal) return;
    try {
      localStorage.setItem('english_quiz_goal', newGoal.toString());
    } catch {
      // Ignore storage quota/access errors
    }
    setSessionGoal(newGoal);

    // If user already reached or exceeded the new goal, finish session right away
    if (sessionAnswered >= newGoal) {
      setIsSessionComplete(true);
      sessionStatsRef.current.isSaved = true;
      scrollToTop();
      ProgressService.recordQuizSession({
        category: activeCategory === 'all' ? 'mixed' : activeCategory,
        score: sessionScore,
        totalQuestions: sessionAnswered,
      }).catch(err => console.warn('Could not save quiz session on goal adjustment:', err));
    }
  };

  // Global event listener for Enter key (never hijacks interactive controls or open modals/menus)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;

      if (document.querySelector('[role="dialog"], [role="menu"]')) {
        return;
      }

      const target = e.target instanceof Element ? e.target : null;
      if (
        target &&
        target.closest(
          'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="menuitem"], [role="link"]'
        )
      ) {
        return;
      }

      if (isSessionComplete) {
        e.preventDefault();
        startNewQuizSession();
      } else if (showNext) {
        e.preventDefault();
        if (sessionAnswered >= sessionGoal) {
          handleCompleteSession();
        } else {
          handleNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isSessionComplete, showNext, sessionAnswered, sessionGoal, handleCompleteSession, handleNextQuestion, startNewQuizSession]);

  // Focus input when new question appears (unless navigating topic tabs via arrow keys)
  useEffect(() => {
    if (suppressAutoInputFocusRef.current) {
      suppressAutoInputFocusRef.current = false;
      return;
    }
    if (currentQuestion && !showNext && !isSessionComplete && inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  }, [currentQuestion, showNext, isSessionComplete]);

  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      getRandomQuestion();

      correctSoundRef.current = new Audio('/audio/sounds/correct.mp3');
      incorrectSoundRef.current = new Audio('/audio/sounds/incorrect.mp3');
    }
  }, [getRandomQuestion]);

  // Cleanup effect: save partial session if unmounting mid-quiz (at least 3 questions answered)
  useEffect(() => {
    return () => {
      const currentStats = sessionStatsRef.current;
      if (currentStats.total >= 3 && !currentStats.isSaved) {
        ProgressService.recordQuizSession({
          category: currentStats.category,
          score: currentStats.score,
          totalQuestions: currentStats.total,
        }).catch(err => console.warn('Could not save unmounted quiz session:', err));
      }

      if (correctSoundRef.current) correctSoundRef.current.pause();
      if (incorrectSoundRef.current) incorrectSoundRef.current.pause();
    };
  }, []);

  const checkAnswer = () => {
    if (!userAnswer.trim()) return;

    const userAnswerNormalized = normalizeText(userAnswer);
    let isAnswerCorrect = false;

    // Conversational synonym helper for common English scenarios
      const checkConversationalEquivalence = (user: string, target: string): boolean => {
        const u = normalizeEnglishPhrase(user);
        const t = normalizeEnglishPhrase(target);

        // Cafe & restaurant beverage orders (e.g. "may i please have a coffee" <=> "i would like a coffee, please" <=> "coffee")
        const coffeePhrases = [
          'i would like a coffee please',
          'i would like a coffee',
          'i like a coffee please',
          'id like a coffee please',
          'id like a coffee',
          'may i please have a coffee',
          'may i have a coffee please',
          'may i have a coffee',
          'can i please have a coffee',
          'can i have a coffee please',
          'can i have a coffee',
          'could i please have a coffee',
          'could i have a coffee please',
          'could i have a coffee',
          'could i get a coffee please',
          'could i get a coffee',
          'a coffee please',
          'coffee please',
          'a coffee',
          'coffee'
        ];
        const isUserCoffee = coffeePhrases.some(p => normalizeEnglishPhrase(p) === u);
        const isTargetCoffee = coffeePhrases.some(p => normalizeEnglishPhrase(p) === t);
        if (isUserCoffee && isTargetCoffee) {
          return true;
        }

        // Bottled water requests
        const waterPhrases = [
          'a bottle of water please',
          'a bottle of water',
          'bottle of water please',
          'bottle of water',
          'water please',
          'water'
        ];
        const isUserWater = waterPhrases.some(p => normalizeEnglishPhrase(p) === u);
        const isTargetWater = waterPhrases.some(p => normalizeEnglishPhrase(p) === t);
        if (isUserWater && isTargetWater) {
          return true;
        }

        // Asking for the restroom / bathroom
        const restroomPhrases = [
          'where is the restroom',
          'where is the bathroom',
          'where is the toilet',
          'where is restroom',
          'where is bathroom',
          'wheres the restroom',
          'wheres the bathroom',
          'wheres the toilet',
          'restroom',
          'bathroom',
          'toilet'
        ];
        const isUserRestroom = restroomPhrases.some(p => normalizeEnglishPhrase(p) === u);
        const isTargetRestroom = restroomPhrases.some(p => normalizeEnglishPhrase(p) === t);
        if (isUserRestroom && isTargetRestroom) {
          return true;
        }

        // Polite check / bill requests
        const billPhrases = [
          'check please',
          'the check please',
          'bill please',
          'the bill please',
          'could i have the check please',
          'could i have the bill please',
          'can i have the check please',
          'can i have the bill please',
          'check',
          'bill'
        ];
        const isUserBill = billPhrases.some(p => normalizeEnglishPhrase(p) === u);
        const isTargetBill = billPhrases.some(p => normalizeEnglishPhrase(p) === t);
        if (isUserBill && isTargetBill) {
          return true;
        }

        // Welcome / polite responses
        const welcomePhrases = [
          'you are welcome',
          'youre welcome',
          'welcome',
          'no problem',
          'not at all',
          'my pleasure'
        ];
        const isUserWelcome = welcomePhrases.some(p => normalizeEnglishPhrase(p) === u);
        const isTargetWelcome = welcomePhrases.some(p => normalizeEnglishPhrase(p) === t);
        if (isUserWelcome && isTargetWelcome) {
          return true;
        }

        // Natural spoken clock-time equivalents (e.g. "two forty five" <=> "quarter to three")
        const timeGroups: string[][] = [
          ['two oclock', "two o'clock", 'two sharp', 'two', '2 00', '200'],
          ['half past two', 'two thirty', '2 30', '230'],
          ['quarter to three', 'a quarter to three', 'two forty five', 'two forty-five', '2 45', '245'],
        ];
        for (const group of timeGroups) {
          const isUserTime = group.some(p => normalizeEnglishPhrase(p) === u);
          const isTargetTime = group.some(p => normalizeEnglishPhrase(p) === t);
          if (isUserTime && isTargetTime) {
            return true;
          }
        }

        return false;
      };

      // Collect all valid target answers (split by '/' if present, filtering out empty entries)
      const rawTargets = currentQuestion.answer.includes('/')
        ? currentQuestion.answer.split('/')
        : [currentQuestion.answer];

      const expandedTargets: string[] = [];
      rawTargets.forEach((target: string) => {
        const clean = target.trim().replace(/^[\/\\()]+|[\/\\()]+$/g, '').trim();
        if (clean.length > 0) {
          expandedTargets.push(clean);
          const noParens = clean.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
          if (noParens && noParens !== clean) {
            expandedTargets.push(noParens);
          }
        }
      });

      for (const target of expandedTargets) {
        if (isAnswerCorrect) break;

        const targetNormalized = normalizeText(target);

        // 1. Exact match after standard normalization
        if (userAnswerNormalized === targetNormalized) {
          isAnswerCorrect = true;
          break;
        }

        // 2. Number equivalence (e.g. '1' <=> 'one')
        if (currentQuestion.type === 'numbers' && checkNumberEquivalence(userAnswerNormalized, targetNormalized)) {
          isAnswerCorrect = true;
          break;
        }

        // 3. Conversational equivalence
        if (checkConversationalEquivalence(userAnswer, target)) {
          isAnswerCorrect = true;
          break;
        }

        // 4. English phrase matching with contraction expansion, synonyms, and article tolerance
        const userEnglishNorm = normalizeEnglishPhrase(userAnswer);
        const targetEnglishNorm = normalizeEnglishPhrase(target);

        if (userEnglishNorm === targetEnglishNorm) {
          isAnswerCorrect = true;
          break;
        }

        // Article tolerance ("where is restroom" === "where is the bathroom")
        const stripArticles = (s: string) => s.replace(/\b(the|a|an)\b/gi, '').replace(/\s+/g, ' ').trim();
        const strippedUser = stripArticles(userEnglishNorm);
        const strippedTarget = stripArticles(targetEnglishNorm);
        if (currentQuestion.type !== 'alphabet' && strippedUser.length > 0 && strippedTarget.length > 0 && strippedUser === strippedTarget) {
          isAnswerCorrect = true;
          break;
        }

        // Substring inclusion with high length overlap (e.g. formal/informal or phrase inclusion)
        if (userEnglishNorm.includes(targetEnglishNorm) || targetEnglishNorm.includes(userEnglishNorm)) {
          const minLen = Math.min(userEnglishNorm.length, targetEnglishNorm.length);
          const maxLen = Math.max(userEnglishNorm.length, targetEnglishNorm.length);
          if (minLen / maxLen >= 0.6) {
            isAnswerCorrect = true;
            break;
          }
        }

        // English Levenshtein typo tolerance (only for words of 3+ letters, forgiving 1 typo in 4-8 chars, 2 in longer)
        if (targetEnglishNorm.length >= 3) {
          const engMaxErrors = Math.max(0, Math.floor((targetEnglishNorm.length - 1) / 5));
          if (engMaxErrors > 0) {
            const engDistance = levenshteinDistance(userEnglishNorm, targetEnglishNorm);
            if (engDistance <= engMaxErrors) {
              isAnswerCorrect = true;
              break;
            }
          }
        }
      }

    setIsCorrect(isAnswerCorrect);
    setIsOverridden(false);
    setShowNext(true);
    const newSessionAnswered = sessionAnswered + 1;
    const newSessionScore = isAnswerCorrect ? sessionScore + 1 : sessionScore;
    setSessionAnswered(newSessionAnswered);

    if (isAnswerCorrect) {
      setSessionScore(newSessionScore);
      playSound(correctSoundRef.current, "correct");
    } else {
      playSound(incorrectSoundRef.current, "incorrect");
      setMissedInSession(prev => [
        ...prev,
        {
          prompt: currentQuestion.prompt,
          answer: currentQuestion.answer,
          userAnswer: userAnswer,
          category: currentQuestion.type,
          target: currentQuestion.target
        }
      ]);
    }

    sessionStatsRef.current = {
      score: newSessionScore,
      total: newSessionAnswered,
      category: activeCategory === 'all' ? 'mixed' : activeCategory,
      isSaved: false
    };

    // Record word attempt in background and check if it reached mastery (MASTERY_THRESHOLD = 3)
    if (currentQuestion) {
      const questionSnapshot = currentQuestion;
      const attemptPromise = ProgressService.recordWordAttempt({
        category: questionSnapshot.type || 'alphabet',
        wordId: questionSnapshot.wordId || questionSnapshot.id || `${questionSnapshot.type}-${questionSnapshot.prompt}`,
        prompt: questionSnapshot.prompt || '',
        answer: questionSnapshot.answer || '',
        target: questionSnapshot.target || '',
        isCorrect: isAnswerCorrect,
      })
        .then(updatedWord => {
          if (updatedWord && updatedWord.masteryLevel >= MASTERY_THRESHOLD) {
            const next = new Set(masteredWordIdsRef.current);
            next.add(updatedWord.wordId);
            if (questionSnapshot.wordId) next.add(questionSnapshot.wordId);
            if (questionSnapshot.id) next.add(questionSnapshot.id);
            masteredWordIdsRef.current = next;
            setMasteredWordIds(next);
            if (currentQuestion?.id === questionSnapshot.id) {
              setIsWordJustMastered(true);
            }
          }
          return updatedWord;
        })
        .catch(err => {
          console.warn('Could not record word attempt:', err);
          return null;
        });
      lastWordAttemptPromiseRef.current = attemptPromise;
    }
  };

  const handleOverrideAnswer = async () => {
    if (!currentQuestion || isCorrect !== false || isOverridden) return;

    setIsCorrect(true);
    setIsOverridden(true);
    const updatedScore = sessionScore + 1;
    setSessionScore(updatedScore);
    sessionStatsRef.current.score = updatedScore;
    setMissedInSession(prev => prev.slice(0, -1));
    playSound(correctSoundRef.current, 'correct');

    const questionSnapshot = currentQuestion;
    try {
      if (lastWordAttemptPromiseRef.current) {
        await lastWordAttemptPromiseRef.current;
      }
      const updatedWord = await ProgressService.overrideWordAttempt({
        category: questionSnapshot.type || 'alphabet',
        wordId: questionSnapshot.wordId || questionSnapshot.id || `${questionSnapshot.type}-${questionSnapshot.prompt}`,
        prompt: questionSnapshot.prompt || '',
        answer: questionSnapshot.answer || '',
        target: questionSnapshot.target || '',
      });
      if (updatedWord && updatedWord.masteryLevel >= MASTERY_THRESHOLD) {
        const next = new Set(masteredWordIdsRef.current);
        next.add(updatedWord.wordId);
        if (questionSnapshot.wordId) next.add(questionSnapshot.wordId);
        if (questionSnapshot.id) next.add(questionSnapshot.id);
        masteredWordIdsRef.current = next;
        setMasteredWordIds(next);
        if (currentQuestion?.id === questionSnapshot.id) {
          setIsWordJustMastered(true);
        }
      }
    } catch (err) {
      console.warn('Could not record overridden word attempt:', err);
    }
  };

  const playSound = (audio: HTMLAudioElement | null, type: string) => {
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          console.warn(`Could not play ${type} sound`, e);
        });
      }
    } catch (e) {
      console.warn(`Error playing ${type} sound`, e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!showNext) {
        checkAnswer();
      } else {
        if (sessionAnswered >= sessionGoal) {
          handleCompleteSession();
        } else {
          handleNextQuestion();
        }
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.slice(0, 250);
    setUserAnswer(newValue);
    setLastInput(newValue);
  };

  const handleCheckAnswer = () => {
    checkAnswer();
  };

  // --- RENDER RECAP SCREEN WHEN SESSION IS COMPLETE ---
  if (isSessionComplete) {
    const completedTotal = sessionAnswered > 0 ? sessionAnswered : sessionGoal;
    const percentage = completedTotal > 0 ? Math.min(100, Math.round((sessionScore / completedTotal) * 100)) : 0;

    let headlineTitle = '';
    let headlinePronunciation = '';
    let headlineEnglish = '';
    let recapIcon = null;

    if (percentage === 100) {
      headlineTitle = 'Outstanding!';
      headlinePronunciation = '';
      headlineEnglish = 'Perfect score! You mastered every question in this session.';
      recapIcon = <FaTrophy className="recap-icon gold" />;
    } else if (percentage >= 80) {
      headlineTitle = 'Great Job!';
      headlinePronunciation = '';
      headlineEnglish = 'Outstanding job! Your English skills are getting stronger.';
      recapIcon = <FaTrophy className="recap-icon silver" />;
    } else if (percentage >= 60) {
      headlineTitle = 'Well Done!';
      headlinePronunciation = '';
      headlineEnglish = 'Solid progress! A little more practice and you will ace it.';
      recapIcon = <FaStar className="recap-icon bronze" />;
    } else {
      headlineTitle = 'Keep Practicing!';
      headlinePronunciation = '';
      headlineEnglish = 'Practice makes perfect. Every question brings you closer!';
      recapIcon = <FaGraduationCap className="recap-icon practice" />;
    }

    return (
      <div className="section quiz-section quiz-recap-section">
        <h2 className="quiz-recap-title">Quiz Session Complete!</h2>

        <div className="quiz-card quiz-recap-card">
          <div className="recap-header">
            <div className="recap-title-row">
              <span className="recap-icon-inline" aria-hidden="true">{recapIcon}</span>
              <h3 className="recap-headline-title">{headlineTitle}</h3>
            </div>
            <div className="recap-subtitle-row">
              {headlinePronunciation && (
                <>
                  <span className="recap-pronunciation">
                    Pronunciation: <span className="pronunciation-text">{headlinePronunciation}</span>
                  </span>
                  <span className="recap-separator" aria-hidden="true">·</span>
                </>
              )}
              <span className="recap-english-subtitle">{headlineEnglish}</span>
            </div>
          </div>

          <div className="recap-hero-score">
            <div className="recap-ring-wrap">
              <svg className="recap-progress-ring" width="164" height="164" viewBox="0 0 164 164" aria-hidden="true">
                <defs>
                  <linearGradient id="scoreRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={percentage === 100 ? '#f59e0b' : percentage >= 80 ? '#3b82f6' : '#4A5AF4'} />
                    <stop offset="100%" stopColor={percentage === 100 ? '#fbbf24' : percentage >= 80 ? '#6366f1' : '#312e81'} />
                  </linearGradient>
                </defs>
                <circle
                  className="recap-ring-track"
                  cx="82"
                  cy="82"
                  r={72}
                  strokeWidth="10"
                />
                <circle
                  className="recap-ring-bar"
                  cx="82"
                  cy="82"
                  r={72}
                  strokeWidth="10"
                  strokeDasharray={452.39}
                  strokeDashoffset={452.39 - (percentage / 100) * 452.39}
                  strokeLinecap="round"
                  transform="rotate(-90 82 82)"
                />
              </svg>
              <div className="recap-ring-label">
                <span className="recap-score-percent">{percentage}%</span>
                <span className="recap-score-ratio">{sessionScore} / {completedTotal} correct</span>
              </div>
            </div>

            <div className="recap-stats-grid" role="group" aria-label="Session summary stats">
              <div className="recap-stat-card">
                <span className="stat-label"><span aria-hidden="true">🎯 </span>Goal</span>
                <span className="stat-value">{completedTotal} Qs</span>
              </div>
              <div className="recap-stat-card correct">
                <span className="stat-label"><span aria-hidden="true">✅ </span>Correct</span>
                <span className="stat-value">{sessionScore}</span>
              </div>
              <div className="recap-stat-card highlight">
                <span className="stat-label"><span aria-hidden="true">🏆 </span>Mastered</span>
                <span className="stat-value">{activeMasteredCount} / {activeTotalWords}</span>
              </div>
              <div className="recap-stat-card pool-left">
                <span className="stat-label"><span aria-hidden="true">📚 </span>Remaining</span>
                <span className="stat-value">{activeRemainingToMaster}</span>
              </div>
            </div>

            <p className="recap-save-notice">
              <FaCheckCircle className="notice-icon" aria-hidden="true" /> Logged as 1 completed quiz in your learning progress
            </p>
          </div>

          {missedInSession.length > 0 && (
            <div className="recap-missed-section">
              <h3>Words to Review from This Session ({missedInSession.length})</h3>
              <p className="missed-hint">Listen to the correct pronunciation to reinforce your memory:</p>
              <div className="missed-words-list">
                {missedInSession.map((item, idx) => (
                  <div key={idx} className="missed-word-item">
                    <div className="missed-word-details">
                      <div className="missed-word-prompt">{renderClozeText(item.prompt)}</div>
                      <div className="missed-word-answers">
                        <span className="correct-answer-text">Answer: <strong>{item.answer.split('/')[0].trim()}</strong></span>
                        {item.userAnswer && (
                          <span className="user-answer-text">You typed: <span className="strikethrough">{item.userAnswer}</span></span>
                        )}
                      </div>
                    </div>
                    <PronunciationButton
                      text={item.target || item.prompt}
                      audioCategory={getAudioCategory(item.category)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="recap-next-session">
            <div className="recap-topic-selector">
              <span className="goal-picker-label">Choose topic:</span>
              <div
                className="recap-topic-pills"
                role="tablist"
                aria-label="Choose quiz topic"
                onKeyDown={handleCategoryTabKeyDown}
              >
                {QUIZ_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  const countInfo = curriculumStats[cat.id];
                  const totalCount = countInfo?.total || 0;
                  const unitBase = cat.id === 'alphabet' ? 'letter' : cat.id === 'basicPhrases' ? 'phrase' : cat.id === 'commonWords' ? 'word' : 'item';
                  const unitText = `${totalCount} ${totalCount === 1 ? unitBase : `${unitBase}s`}`;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`recap-topic-pill ${isActive ? 'active' : ''}`}
                      onClick={() => handleCategoryChange(cat.id)}
                      title={`Practice ${cat.label} (${unitText})`}
                    >
                      <span className="cat-icon" aria-hidden="true">{cat.icon}</span>
                      <span className="cat-label">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="recap-goal-picker">
              <span className="goal-picker-label">Choose next quiz length:</span>
              <div className="goal-picker-buttons" role="group" aria-label="Next quiz length">
                {[5, 10, 20].map(count => (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={sessionGoal === count}
                    className={`recap-goal-btn ${sessionGoal === count ? 'active' : ''}`}
                    onClick={() => {
                      setSessionGoal(count);
                      try {
                        localStorage.setItem('english_quiz_goal', count.toString());
                      } catch {
                        // Ignore storage quota/access errors
                      }
                    }}
                    title={`Set next quiz to ${count} questions`}
                  >
                    {count} Qs
                  </button>
                ))}
              </div>
            </div>

            <div className="quiz-buttons recap-quiz-buttons">
              <button 
                type="button"
                className="next-button start-new-quiz-button" 
                onClick={() => startNewQuizSession(sessionGoal)}
                autoFocus
                title="Start next quiz session"
                aria-label={`Start Next Quiz (${sessionGoal} Qs)`}
              >
                <span className="btn-main-label">
                  <FaRedo className="btn-icon" aria-hidden="true" /> Start Next Quiz ({sessionGoal} Qs)
                </span>
                <span className="btn-hint-badge" aria-hidden="true">
                  press <span className="btn-kbd">↵ Enter</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER LOADING STATE ---
  if (!data || !currentQuestion) {
    return (
      <div className="section quiz-section">
        <h2>Test Your Knowledge</h2>
        <div className="quiz-card" role="status" aria-live="polite">
          <h3>Loading quiz questions...</h3>
          <p>Please wait while we prepare your questions.</p>
        </div>
      </div>
    );
  }

  // --- RENDER ACTIVE QUIZ SESSION ---
  const progressPercent = sessionGoal > 0 ? Math.min(100, Math.round((sessionAnswered / sessionGoal) * 100)) : 0;
  const hasVisiblePrompt = Boolean(currentQuestion.dialogue || !currentQuestion.isAudioMode);

  return (
    <div className="section quiz-section">
      <h2 className="quiz-page-title">Test Your Knowledge</h2>

      {/* Topic Category Filter Bar */}
      <div className="quiz-category-filter-bar">
        <div
          className="category-filter-scroll"
          role="tablist"
          aria-label="Quiz topic filter"
          onKeyDown={handleCategoryTabKeyDown}
        >
          {QUIZ_CATEGORIES.map((cat) => {
            const stats = curriculumStats[cat.id] || { total: 0, mastered: 0 };
            const isActive = activeCategory === cat.id;
            const isCategoryMastered = stats.total > 0 && stats.mastered >= stats.total;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className={`category-filter-pill ${isActive ? 'active' : ''} ${isCategoryMastered ? 'mastered' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
                title={`Practice ${cat.label} (${stats.mastered}/${stats.total} mastered)`}
              >
                <span className="cat-icon" aria-hidden="true">{cat.icon}</span>
                <span className="cat-label">{cat.label}</span>
                <span className="cat-count-badge">
                  {stats.mastered > 0 ? `${stats.mastered}/${stats.total}` : stats.total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modern Compact Quiz Header Panel / Game HUD */}
      <div className="quiz-header-panel">
        <div
          className="quiz-progress-bar-container"
          role="progressbar"
          aria-label="Session progress"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div 
            className="quiz-progress-bar-fill" 
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        <div className="quiz-top-bar">
          <div className="session-progress-counter">
            <span className="counter-label">Question</span>
            <span className="counter-current">{sessionIndex}</span>
            <span className="counter-total">of {sessionGoal}</span>
          </div>

          <div className="session-score-badge">
            <span>Score: <strong>{sessionScore}</strong> / {sessionAnswered}</span>
          </div>

          <div className="quiz-goal-selector" role="group" aria-label="Session question count">
            {[5, 10, 20].map(count => (
              <button
                key={count}
                type="button"
                aria-pressed={sessionGoal === count}
                className={`goal-pill ${sessionGoal === count ? 'active' : ''}`}
                onClick={() => handleGoalChange(count)}
                title={`Set quiz session to ${count} questions`}
              >
                {count} Qs
              </button>
            ))}
          </div>
        </div>

        <div className="curriculum-pool-badge" title="Mastered words are removed from future questions">
          <span className="pool-icon" aria-hidden="true">🏆</span>
          <span>Mastered: <strong>{activeMasteredCount}</strong> / {activeTotalWords}</span>
          <span className="pool-remaining-tag">({activeRemainingToMaster} remaining)</span>
        </div>
      </div>

      <div className="quiz-card">
        {/* Category & Mode Badge */}
        {currentQuestion.badge && (
          <div className="quiz-mode-pill-container">
            <span className="quiz-mode-pill">{renderLeadingEmojiBadge(currentQuestion.badge)}</span>
          </div>
        )}

        <h3 id="quiz-question-hint" className="quiz-question-hint">{renderClozeText(currentQuestion.hint)}</h3>

        {/* Dialogue Cloze Card if Dialogue Mode */}
        {currentQuestion.dialogue ? (
          <div className="quiz-dialogue-card" role="region" aria-label="Conversation dialogue">
            <div id="quiz-question-prompt" className="quiz-dialogue-lines">
              <div className="dialogue-bubble speaker-a">
                <span className="dialogue-avatar" aria-hidden="true">A</span>
                <div className="dialogue-content">
                  <span className="dialogue-text">"{currentQuestion.dialogue.speakerA}"</span>
                </div>
              </div>
              <div className="dialogue-bubble speaker-b">
                <span className="dialogue-avatar" aria-hidden="true">B</span>
                <div className="dialogue-content">
                  <span className="dialogue-text">
                    {currentQuestion.dialogue.speakerBPrefix ? `${currentQuestion.dialogue.speakerBPrefix} ` : ''}
                    <strong className="dialogue-cloze-target">{renderClozeText(currentQuestion.dialogue.clozeDisplay)}</strong>
                    {currentQuestion.dialogue.speakerBSuffix || ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : currentQuestion.isAudioMode ? null : (
          <div className="quiz-prompt">
            <span id="quiz-question-prompt" className="quiz-prompt-text">{renderClozeText(currentQuestion.prompt)}</span>
          </div>
        )}

        {/* Dedicated Audio Controller ONLY for Audio Dictation or prompts where the English words are already shown */}
        {(currentQuestion.isAudioMode ||
          currentQuestion.badge === '🔢 Digits' ||
          currentQuestion.badge === '⏰ Time & Digits') &&
          (currentQuestion.audioText || currentQuestion.target) && (
          <div className={`quiz-audio-controller ${currentQuestion.isAudioMode ? 'hero-audio' : ''}`} role="toolbar" aria-label="Audio controls">
            <button
              type="button"
              className={`quiz-audio-btn primary ${isPlayingAudio ? 'playing' : ''}`}
              onClick={() => playAudio(currentQuestion.audioText || currentQuestion.target, 0.92, getAudioCategory(currentQuestion.type))}
              aria-label="Play audio"
            >
              <FaVolumeUp className={isPlayingAudio ? "pulse-animation" : ""} aria-hidden="true" />
              <span>{isPlayingAudio ? "Speaking..." : "Play Audio"}</span>
            </button>
            <button
              type="button"
              className="quiz-audio-btn slow"
              onClick={() => playAudio(currentQuestion.audioText || currentQuestion.target, 0.72, getAudioCategory(currentQuestion.type))}
              aria-label="Play audio slowly at 0.7x speed"
              title="Listen at slower 0.7x speed"
            >
              <span className="slow-icon" aria-hidden="true">🐢</span>
              <span>Slow (0.7x)</span>
            </button>
          </div>
        )}
        <div className="input-container">
          <label htmlFor="quiz-answer-input" id="quiz-answer-sr-label" className="visually-hidden">
            Your answer
          </label>
          <input
            ref={inputRef}
            id="quiz-answer-input"
            type="text"
            className="quiz-input"
            value={userAnswer}
            maxLength={250}
            onChange={handleInputChange} 
            onKeyDown={handleKeyDown}
            placeholder="Your answer here..."
            aria-label="Your answer"
            aria-labelledby={
              hasVisiblePrompt
                ? 'quiz-answer-sr-label quiz-question-hint quiz-question-prompt'
                : 'quiz-answer-sr-label quiz-question-hint'
            }
            disabled={showNext}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>

        <div className="quiz-buttons">
          {!showNext && (
            <button type="button" className="check-button" onClick={handleCheckAnswer} aria-label="Check Answer">
              <span className="btn-main-label">Check Answer</span>
              <span className="btn-hint-badge" aria-hidden="true">
                press <span className="btn-kbd">↵ Enter</span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Persistent polite live region + Fluid Duolingo-style Bottom Feedback Sheet */}
      <div className="quiz-feedback-live-region" aria-live="polite" aria-atomic="true">
        {showNext && isCorrect !== null && (
          <div 
            className={`quiz-feedback-drawer ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}
            role="region"
            aria-label="Answer feedback"
          >
            <div className="feedback-drawer-inner">
              <div className="feedback-info-area">
                <div className="feedback-header-row">
                  {isCorrect ? (
                    <FaCheckCircle className="feedback-icon correct-icon" aria-hidden="true" />
                  ) : (
                    <FaTimesCircle className="feedback-icon incorrect-icon" aria-hidden="true" />
                  )}
                  <div className="feedback-text-content">
                    <span className="feedback-title">
                      {isCorrect ? (isOverridden ? 'Correct! (Overridden)' : 'Correct!') : 'Not quite'}
                    </span>
                    {isCorrect && isOverridden && (
                      <div className="feedback-overridden-note">
                        Answer accepted as correct — score &amp; mastery updated!
                      </div>
                    )}
                    {!isCorrect && (
                      <div className="feedback-answer-line">
                        <span>The correct answer is: </span>
                        <strong className="feedback-correct-word">
                          {currentQuestion.answer.includes('/') 
                            ? currentQuestion.answer.split('/')[0].trim()
                            : currentQuestion.answer.trim()}
                        </strong>
                      </div>
                    )}

                    {isCorrect && isWordJustMastered && (
                      <div className="word-mastered-note">
                        <span aria-hidden="true">🏆 </span><strong>Word Mastered ({MASTERY_THRESHOLD}/{MASTERY_THRESHOLD})!</strong> Removed from upcoming questions.
                      </div>
                    )}
                  </div>
                </div>

                {/* Audio button in feedback sheet if available */}
                {currentQuestion.target && (
                  <div className="feedback-audio-action">
                    <PronunciationButton 
                      text={currentQuestion.target}
                      className="feedback-pronounce-btn"
                      audioCategory={getAudioCategory(currentQuestion.type)}
                    />
                  </div>
                )}
              </div>

              <div className="feedback-action-area">
                {!isCorrect && (
                  <button
                    type="button"
                    className="feedback-override-button"
                    onClick={handleOverrideAnswer}
                    title="Mark my answer as correct (alternative valid translation or phrasing)"
                  >
                    <span aria-hidden="true">💡 </span>I was right
                  </button>
                )}
                {sessionAnswered < sessionGoal ? (
                  <button 
                    type="button"
                    className={`feedback-continue-button ${isCorrect ? 'btn-next-correct' : 'btn-next-incorrect'}`} 
                    onClick={handleNextQuestion} 
                    autoFocus
                    aria-label={`Next Question (${sessionIndex + 1}/${sessionGoal})`}
                  >
                    <span className="btn-main-label">Next Question ({sessionIndex + 1}/{sessionGoal})</span>
                    <span className="btn-hint-badge" aria-hidden="true">
                      press <span className="btn-kbd">↵ Enter</span>
                    </span>
                  </button>
                ) : (
                  <button 
                    type="button"
                    className="feedback-continue-button finish-quiz-button" 
                    onClick={handleCompleteSession} 
                    autoFocus
                    aria-label="Complete Quiz & View Results"
                  >
                    <span className="btn-main-label">
                      <FaCheckCircle className="btn-icon" aria-hidden="true" /> Complete Quiz & View Results <span aria-hidden="true">🎉</span>
                    </span>
                    <span className="btn-hint-badge" aria-hidden="true">
                      press <span className="btn-kbd">↵ Enter</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;