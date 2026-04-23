const scenarioSnippet = [
  {
    id: "automation-subsidies",
    title: "Government Automation Subsidies",
    subtitle: "Federal grants are available for mechanized operations.",
    description: "You can apply for grants to install automated milking and feeding lines, which drastically cut labor costs but require increasing herd density to qualify. Or pass on the grant.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Accept grant & increase density",
        visibleSavingsLabel: "+$5,000,000 savings",
        feedback: "You mechanized the farm and crammed in more animals.",
        effects: { savings: 5000000, pollution: 6, animalWelfare: -10, communityHealth: -2 }
      },
      {
        text: "Pass on the grant",
        visibleSavingsLabel: "-$100,000 savings",
        feedback: "You maintained your current workforce and herd size.",
        effects: { savings: -100000, pollution: 0, animalWelfare: 2, communityHealth: 1 }
      }
    ]
  },
  {
    id: "methane-digester",
    title: "Methane Digester Investment",
    subtitle: "The state is pushing for 'green' energy solutions.",
    description: "You can build a massive anaerobic digester. It generates lucrative biogas revenue, but requires you to actually increase your manure lagoon size to feed the machine, increasing spill risks.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Build digester & expand lagoons",
        visibleSavingsLabel: "+$9,000,000 savings",
        feedback: "You cashed in on biogas while risking larger manure spills.",
        effects: { savings: 9000000, pollution: 8, animalWelfare: -4, communityHealth: -6 }
      },
      {
        text: "Keep current waste management",
        visibleSavingsLabel: "-$250,000 savings",
        feedback: "You absorbed the cost of standard waste mitigation.",
        effects: { savings: -250000, pollution: -2, animalWelfare: 1, communityHealth: 3 }
      }
    ]
  },
  {
    id: "contract-grower-expansion",
    title: "Contract Grower Network",
    subtitle: "You can shift risk to independent farmers.",
    description: "Shift ownership of the animals to yourself but make independent contractors bear all facility and waste liability. It’s highly profitable but exploits rural communities.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Exploit contract growers",
        visibleSavingsLabel: "+$12,000,000 savings",
        feedback: "You shifted all liability to impoverished farmers.",
        effects: { savings: 12000000, pollution: 4, animalWelfare: -5, communityHealth: -12 }
      },
      {
        text: "Keep operations in-house",
        visibleSavingsLabel: "-$500,000 savings",
        feedback: "You took responsibility for your own facilities.",
        effects: { savings: -500000, pollution: -1, animalWelfare: 2, communityHealth: 5 }
      }
    ]
  },
  {
    id: "genetic-engineering",
    title: "Aggressive Genetic Selection",
    subtitle: "A new breed grows 30% faster.",
    description: "Switch to a heavily modified breed. They reach slaughter weight in record time, skyrocketing profits, but their organs often fail from the rapid growth.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Adopt the fast-grow breed",
        visibleSavingsLabel: "+$18,000,000 savings",
        feedback: "Profits soared, but the animals suffer immense physical strain.",
        effects: { savings: 18000000, pollution: 2, animalWelfare: -15, communityHealth: -1 }
      },
      {
        text: "Stick to heritage breeds",
        visibleSavingsLabel: "-$800,000 savings",
        feedback: "You prioritized animal health over unnatural growth speeds.",
        effects: { savings: -800000, pollution: 0, animalWelfare: 8, communityHealth: 2 }
      }
    ]
  },
  {
    id: "water-rights-buyout",
    title: "Regional Water Rights",
    subtitle: "A drought hits, water is scarce.",
    description: "You have the capital to buy up the local water rights, securing your massive usage needs while drying up nearby residential wells.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Monopolize local water",
        visibleSavingsLabel: "+$24,000,000 savings",
        feedback: "Your farm thrived while the local town's wells ran dry.",
        effects: { savings: 24000000, pollution: 9, animalWelfare: -2, communityHealth: -14 }
      },
      {
        text: "Ration water usage",
        visibleSavingsLabel: "-$1,500,000 savings",
        feedback: "You took a hit to production but saved the town's water supply.",
        effects: { savings: -1500000, pollution: -3, animalWelfare: 2, communityHealth: 8 }
      }
    ]
  },
  {
    id: "deregulation-lobbying",
    title: "Ag-Gag Legislation",
    subtitle: "Undercover activists are a threat.",
    description: "Pour millions into lobbying state legislature for 'ag-gag' laws, making it a felony to record video inside your facilities, securing your reputation and future stock prices.",
    imageBase: "assets/images/scenario-placeholder",
    choices: [
      {
        text: "Fund the Ag-Gag bill",
        visibleSavingsLabel: "+$32,000,000 savings",
        feedback: "You bought legal immunity and hid your practices from the public.",
        effects: { savings: 32000000, pollution: 3, animalWelfare: -10, communityHealth: -8 }
      },
      {
        text: "Allow transparency",
        visibleSavingsLabel: "-$2,000,000 savings",
        feedback: "You spent on compliance and PR instead of silencing whistleblowers.",
        effects: { savings: -2000000, pollution: -2, animalWelfare: 4, communityHealth: 6 }
      }
    ]
  }
];