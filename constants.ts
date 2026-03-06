import { RoadmapStep } from './types';

export const ROADMAP_ITEMS = [
  {
    id: RoadmapStep.INTRODUCTION,
    title: 'Qubits & Basics',
    description: 'Understanding the fundamental unit of quantum information: The Qubit.',
    icon: 'Atom'
  },
  {
    id: RoadmapStep.GATES,
    title: 'Quantum Gates',
    description: 'Manipulating qubits using Hadamard, Pauli-X, Y, Z gates.',
    icon: 'Cpu'
  },
  {
    id: RoadmapStep.ALGORITHMS,
    title: 'Algorithms',
    description: 'Famous algorithms: Deutsch-Jozsa & Grover.',
    icon: 'Network'
  },
  {
    id: RoadmapStep.CRYPTOGRAPHY,
    title: 'Cryptography',
    description: 'Secure Key Distribution (BB84 Protocol).',
    icon: 'Lock'
  }
];

export const YOUTUBE_LINKS = {
  [RoadmapStep.INTRODUCTION]: [
    { title: "Quantum Computers Explained (Kurzgesagt)", url: "https://www.youtube.com/watch?v=JhHMJCUmq28" },
    { title: "The Bloch Sphere", url: "https://youtu.be/4EGY4ajn1Iw?si=tWmZdM7QasL9ZzB0" }
  ],
  [RoadmapStep.GATES]: [
    { title: "Quantum Gates and Circuits", url: "https://youtu.be/30U2DTfIrOU?si=2kq3Ep1GPtJ3keMG" }
  ],
  [RoadmapStep.ALGORITHMS]: [
    { title: "Grover's Algorithm Explained", url: "https://youtu.be/hnpjC8WQVrQ?si=z696BkeGINT-Hl8F" },
    { title: "Deutsch-Jozsa Algorithm Explained", url: "https://youtu.be/7MdEHsRZxvo?si=ZM4-sL0yyFG3KEBt" }
  ],
  [RoadmapStep.CRYPTOGRAPHY]: [
    { title: "Quantum Cryptography (BB84)", url: "https://youtu.be/2kdRuqvIaww?si=BTugfC2ZpdkVVV5x" }
  ]
};

export const RECOMMENDED_BOOKS = [
  { 
    title: "Quantum Computation and Quantum Information", 
    author: "Nielsen & Chuang",
    url: "https://www.amazon.com/s?k=Quantum+Computation+and+Quantum+Information+Nielsen+Chuang"
  },
  { 
    title: "Quantum Computing for Everyone", 
    author: "Chris Bernhardt",
    url: "https://www.amazon.com/s?k=Quantum+Computing+for+Everyone+Chris+Bernhardt"
  },
  { 
    title: "Programming Quantum Computers", 
    author: "Eric R. Johnston",
    url: "https://www.amazon.com/s?k=Programming+Quantum+Computers+Eric+R.+Johnston"
  }
];