export interface DialogueLine {
  speaker: string;
  text: string;
  avatar?: string;
}

export const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Narrator",
    text: "Millbrook used to be the greenest street in the city. Children played outside. Birds sang all day long.",
  },
  {
    speaker: "Narrator",
    text: "But over the years, things changed. Energy use skyrocketed. The sky turned grey. The trees started dying.",
  },
  {
    speaker: "Narrator",
    text: "Now, only one person believes this street can be saved...",
  },
];

export const STREET_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    text: "Something's not right here. The sky looks... yellow. And where are all the birds?",
  },
  {
    speaker: "Kai",
    text: "That house at the end of the street — all the lights are on, even during the day. I should check it out.",
  },
];

export const HOUSE_ENTRY_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    text: "Wow... every single appliance in this house is running! No wonder the energy bill is through the roof.",
  },
  {
    speaker: "Kai",
    text: "Let me look around. I need to find what's wasting the most energy and turn it off.",
  },
  {
    speaker: "Kai",
    text: "I can see the energy meter on my display. Each time I turn something off, it should go down.",
  },
];

export const ROOFTOP_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    text: "The rooftop! There's plenty of space up here for solar panels.",
  },
  {
    speaker: "Kai",
    text: "Solar panels generate electricity from sunlight. If I install enough, maybe I can offset all the energy this house uses!",
  },
  {
    speaker: "Kai",
    text: "Click on the empty spaces to install panels. Watch the energy balance change!",
  },
];

export const NET_ZERO_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Narrator",
    text: "Amazing! The house is now generating as much energy as it consumes.",
  },
  {
    speaker: "Narrator",
    text: "This is called NET ZERO — not zero energy use, but a perfect balance between consumption and generation.",
  },
  {
    speaker: "Kai",
    text: "Look at the sky! It's clearing up! The trees are turning green again!",
  },
  {
    speaker: "Narrator",
    text: "If every house on this street did the same, Millbrook could truly become The Last Green Street once more.",
  },
  {
    speaker: "Narrator",
    text: "Remember: every switch you flip, every panel you install — it all adds up. The planet's future is in YOUR hands.",
  },
];

export const LEARNING_FACTS_DIALOGUE: Record<string, DialogueLine[]> = {
  ac_bedroom: [
    {
      speaker: "Kai",
      text: "Air conditioners are one of the biggest energy users in a home. Setting the temperature just 2°C higher saves 10% energy.",
    },
  ],
  fridge_kitchen: [
    {
      speaker: "Kai",
      text: "Leaving the fridge door open wastes energy equivalent to lighting a room for an hour. Always close it promptly!",
    },
  ],
  heater_living: [
    {
      speaker: "Kai",
      text: "Room heaters are among the most energy-intensive appliances. Wearing a sweater can save an incredible amount of energy!",
    },
  ],
  solar_panel_1: [
    {
      speaker: "Kai",
      text: "One solar panel generates enough electricity in a day to power a TV for 10 hours. The sun is free energy!",
    },
  ],
};
