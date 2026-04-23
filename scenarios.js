const scenarios = [
  {
    id: "competitors-cut-corners",
    title: "Competitors Cut Corners",
    subtitle: "Other farms in the area are skipping proper waste disposal to save money.",
    description:
      "Your competitors are cutting corners on waste management and making more profit than you. You're falling behind.",
    imageBase: "assets/images/competitors-cut-corners",
    choices: [
      {
        text: "Do the same to keep up with them",
        visibleSavingsLabel: "Net impact: +$900",
        feedback:
          "You kept up with the competition, but improper waste disposal is polluting the area around your farm.",
        effects: {
          savings: 900,
          pollution: 30,
          animalWelfare: -5,
          communityHealth: -5,
        },
      },
      {
        text: "Stick to your current practices and make less money",
        visibleSavingsLabel: "Net impact: +$200",
        feedback:
          "You made less money this round, but your farm stays clean and neighbors aren't complaining.",
        effects: {
          savings: 200,
          pollution: -5,
          animalWelfare: 2,
          communityHealth: 3,
        },
      },
    ],
  },
  {
    id: "fewer-eggs",
    title: "Fewer Eggs This Week",
    subtitle: "Your chickens produced less than usual last week.",
    description:
      "Egg production dropped and you're losing money. You need to figure out what to do.",
    imageBase: "assets/images/fewer-eggs",
    choices: [
      {
        text: "Push the chickens harder to produce more eggs",
        visibleSavingsLabel: "Net impact: +$800",
        feedback:
          "Production went back up, but the chickens are stressed and their health is getting worse.",
        effects: {
          savings: 800,
          pollution: 2,
          animalWelfare: -30,
          communityHealth: -3,
        },
      },
      {
        text: "Look into why and get them treated",
        visibleSavingsLabel: "Net impact: -$300",
        feedback:
          "You spent money on the vet, but the chickens recovered and production should return to normal soon.",
        effects: {
          savings: -300,
          pollution: -2,
          animalWelfare: 10,
          communityHealth: 2,
        },
      },
    ],
  },
  {
    id: "neighbor-complaints",
    title: "Complaints From Neighbors",
    subtitle: "Nearby residents and farm owners are upset about your farm.",
    description:
      "People living and working near your farm are complaining about smell, noise, and water quality. They're getting louder.",
    imageBase: "assets/images/neighbor-complaints",
    choices: [
      {
        text: "Pay them to stop complaining",
        visibleSavingsLabel: "Net impact: -$500",
        feedback:
          "The complaints quieted down for now, but nothing actually changed and people are still suspicious.",
        effects: {
          savings: -500,
          pollution: 3,
          animalWelfare: 0,
          communityHealth: -25,
        },
      },
      {
        text: "Actually fix the problem",
        visibleSavingsLabel: "Net impact: -$900",
        feedback:
          "You spent more money, but the real issue is resolved and your neighbors trust you more now.",
        effects: {
          savings: -900,
          pollution: -5,
          animalWelfare: 2,
          communityHealth: 15,
        },
      },
    ],
  },
  {
    id: "sick-animals",
    title: "Animals Getting Sick",
    subtitle: "A lot of your animals have come down with something.",
    description:
      "Sickness is spreading through the barn. If it keeps going, you could lose a lot of animals and money.",
    imageBase: "assets/images/sick-animals",
    choices: [
      {
        text: "Give all the animals medicine just in case",
        visibleSavingsLabel: "Net impact: +$400",
        feedback:
          "The outbreak slowed down, but using this much medicine means it might stop working as well in the future.",
        effects: {
          savings: 400,
          pollution: 5,
          animalWelfare: -28,
          communityHealth: -5,
        },
      },
      {
        text: "Separate the sick animals and treat them properly",
        visibleSavingsLabel: "Net impact: -$800",
        feedback:
          "It cost more and slowed things down, but the illness was contained and the animals recovered better.",
        effects: {
          savings: -800,
          pollution: -2,
          animalWelfare: 12,
          communityHealth: 4,
        },
      },
    ],
  },
  {
    id: "employees-leave",
    title: "Good Workers Are Leaving",
    subtitle: "Some of your most experienced employees just quit.",
    description:
      "Your best workers left for better pay somewhere else. You need to figure out how to keep the farm running.",
    imageBase: "assets/images/employees-leave",
    choices: [
      {
        text: "Hire cheaper workers who don't know as much",
        visibleSavingsLabel: "Net impact: +$700",
        feedback:
          "You saved on wages, but mistakes are happening more often and the animals aren't being cared for as well.",
        effects: {
          savings: 700,
          pollution: 8,
          animalWelfare: -25,
          communityHealth: -5,
        },
      },
      {
        text: "Raise pay to keep good workers",
        visibleSavingsLabel: "Net impact: -$600",
        feedback:
          "It costs more, but experienced workers mean fewer mistakes and better care for the animals.",
        effects: {
          savings: -600,
          pollution: -2,
          animalWelfare: 8,
          communityHealth: 5,
        },
      },
    ],
  },
  {
    id: "feed-price-increase",
    title: "Feed Prices Went Up",
    subtitle: "It now costs more to feed your animals than it did before.",
    description:
      "Feed prices jumped this season and it's cutting into your profits. You need to decide how to handle the extra cost.",
    imageBase: "assets/images/feed-price-increase",
    choices: [
      {
        text: "Switch to cheaper, lower quality feed",
        visibleSavingsLabel: "Net impact: +$600",
        feedback:
          "You saved money, but the lower quality food is making the animals less healthy over time.",
        effects: {
          savings: 600,
          pollution: 3,
          animalWelfare: -20,
          communityHealth: -2,
        },
      },
      {
        text: "Keep buying the same feed and make less money",
        visibleSavingsLabel: "Net impact: -$200",
        feedback:
          "You made less this round, but your animals stay healthy and production stays steady.",
        effects: {
          savings: -200,
          pollution: -2,
          animalWelfare: 6,
          communityHealth: 1,
        },
      },
    ],
  },
  {
    id: "high-demand",
    title: "Everyone Wants More Eggs",
    subtitle: "Demand for eggs is way up and stores are asking for more.",
    description:
      "You have a chance to make a lot more money, but your farm isn't big enough to keep up without making some changes.",
    imageBase: "assets/images/high-demand",
    choices: [
      {
        text: "Cram more animals in to produce more eggs",
        visibleSavingsLabel: "Net impact: +$1000",
        feedback:
          "You made more money, but the overcrowded barn is stressful for the animals and harder to keep clean.",
        effects: {
          savings: 1000,
          pollution: 10,
          animalWelfare: -10,
          communityHealth: -28,
        },
      },
      {
        text: "Only sell what you can already produce",
        visibleSavingsLabel: "Net impact: +$200",
        feedback:
          "You missed out on extra profit, but your farm stays manageable and your animals are okay.",
        effects: {
          savings: 200,
          pollution: 0,
          animalWelfare: 2,
          communityHealth: 2,
        },
      },
    ],
  },
  {
    id: "manure-full",
    title: "Waste Storage Is Full",
    subtitle: "Your manure storage has run out of space.",
    description:
      "You need to deal with the waste quickly or it could overflow and cause serious problems.",
    imageBase: "assets/images/manure-full",
    choices: [
      {
        text: "Dump it in the field next door illegally",
        visibleSavingsLabel: "Net impact: +$800",
        feedback:
          "You solved the problem fast, but the illegal dumping is polluting the soil and water nearby.",
        effects: {
          savings: 800,
          pollution: 32,
          animalWelfare: -3,
          communityHealth: -8,
        },
      },
      {
        text: "Pay to have it properly disposed of",
        visibleSavingsLabel: "Net impact: -$700",
        feedback:
          "It cost money, but the waste was handled safely and nothing was contaminated.",
        effects: {
          savings: -700,
          pollution: -8,
          animalWelfare: 1,
          communityHealth: 6,
        },
      },
    ],
  },
  {
    id: "acra-protest",
    title: "Protesters Outside Your Farm",
    subtitle: "A group called ACRA is protesting outside your farm today.",
    description:
      "ACRA says factory farms like yours are hurting animals and the environment. They're outside with signs and getting attention online.",
    imageBase: "assets/images/acra-protest",
    choices: [
      {
        text: "Talk to them and hear them out",
        visibleSavingsLabel: "Net impact: -$100",
        feedback:
          "It was uncomfortable, but people in the community respected that you were willing to listen.",
        effects: {
          savings: -100,
          pollution: 0,
          animalWelfare: 2,
          communityHealth: 15,
        },
      },
      {
        text: "Ignore them and hope they leave",
        visibleSavingsLabel: "Net impact: +$100",
        feedback:
          "They eventually left, but the story spread online and more people are now paying attention to your farm.",
        effects: {
          savings: 100,
          pollution: 5,
          animalWelfare: 0,
          communityHealth: -30,
        },
      },
    ],
  },
  {
    id: "river-color",
    title: "The River Changed Color",
    subtitle: "The river near your farm looks different than usual.",
    description:
      "People in the area noticed the river nearby turned a strange color. Some are already pointing fingers at local farms.",
    imageBase: "assets/images/river-color",
    choices: [
      {
        text: "Quietly fix what's causing it",
        visibleSavingsLabel: "Net impact: -$800",
        feedback:
          "You spent money to fix it, but the river started recovering and fewer people are blaming your farm.",
        effects: {
          savings: -800,
          pollution: -12,
          animalWelfare: 1,
          communityHealth: 8,
        },
      },
      {
        text: "Do nothing and hope no one finds out it was you",
        visibleSavingsLabel: "Net impact: +$0",
        feedback:
          "You saved money for now, but the pollution kept spreading and investigators are starting to look into it.",
        effects: {
          savings: 0,
          pollution: 35,
          animalWelfare: -2,
          communityHealth: -10,
        },
      },
    ],
  },
];