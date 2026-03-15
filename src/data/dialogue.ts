export type DialogueMode = "speech" | "thought" | "narration";

export interface DialogueLine {
  speaker: string;
  text: string;
  mode: DialogueMode;
  avatar?: string;
}

export const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Narrator",
    mode: "narration",
    text: "This is the story of Millbrook — once the greenest, happiest street in the whole city.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "Children played cricket on the road. Mrs. Sharma's jasmine garden filled the air with sweetness. Everyone knew everyone.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "But slowly... things changed. More ACs. More gadgets. Nobody noticed the sky growing pale.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "Until one day, a young student named Kai returned home from school and saw a street they barely recognized.",
  },
];

export const STREET_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "thought",
    text: "What happened to this place...? The sky looks like someone spilled old tea across it.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "The big tree in the park — it used to be so green. Now it looks sick. And I can't hear any birds anymore.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Wait... that house at the end of the street. Every single light is blazing. Even in broad daylight!",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "Something's really wrong here. I need to investigate that house. Maybe I can figure out what's causing all this.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Mr. Verma's house... he used to give us mangoes in summer. The door seems unlocked. I should go in and check.",
  },
];

export const HOUSE_ENTRY_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "speech",
    text: "Hello? Mr. Verma? Is anyone home...?",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "The house was empty. But every appliance was running — as if someone left in a hurry and forgot to turn anything off.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Three bedroom lights on... and it's the middle of the afternoon. The AC is blasting! And is that heater seriously running on a warm day?",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "No wonder the energy bill's through the roof. I can feel the wasted electricity in the air.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Let me see... I'll check each room carefully. If I can turn off the wasteful stuff, maybe it'll make a difference.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "I can see the energy readings on my wrist display. Every time I turn something off, the numbers should drop. Let's start.",
  },
];

export const BEDROOM_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "thought",
    text: "Three lights in one bedroom? That's way too many. And the AC is set to 16 degrees — that's practically a freezer!",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "I'll turn off the extra lights and adjust the AC. Nobody even needs it that cold.",
  },
];

export const KITCHEN_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "thought",
    text: "The fridge door is wide open! All the cold air is escaping... what a waste.",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "And the microwave is running empty? Was someone heating... nothing? I'll switch this off right away.",
  },
];

export const LIVING_ROOM_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "thought",
    text: "The TV is on, playing to an empty couch. The heater is glowing red... on a warm summer day.",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "This heater alone probably uses more electricity than everything else combined. Let me kill it first.",
  },
];

export const ROOFTOP_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "speech",
    text: "Whoa... the view from up here. I can see the whole street. And those grey clouds — they're not natural.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "There's so much empty space on this rooftop. If I installed solar panels here...",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Solar panels generate electricity from sunlight — for free! Each one could offset hundreds of watts.",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "I see the mounting spots already marked out. If I install all four panels, maybe... just maybe... I can reach net zero.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "NET ZERO: When a building generates as much clean energy as it consumes. The holy grail of sustainability.",
  },
];

export const FIRST_APPLIANCE_OFF: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "speech",
    text: "Yes! I turned it off! I can already see the energy meter dropping.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "Every little bit counts. If one appliance makes this much difference, imagine what turning off all the wasteful ones could do.",
  },
];

export const THREE_APPLIANCES_OFF: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "speech",
    text: "That's three down! The sky is already starting to look a tiny bit clearer. Am I imagining things?",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "Kai wasn't imagining it. As the house's energy consumption dropped, the local pollution visibly decreased.",
  },
];

export const NET_ZERO_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kai",
    mode: "speech",
    text: "Wait... the numbers... generation just exceeded consumption!",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "WE DID IT! NET ZERO! Look at the sky — it's turning BLUE again!",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "And just like that, a single house began to heal an entire street. The sky cleared. The trees stirred. Birds began to return.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "NET ZERO isn't about using zero energy. It's about balance — consuming thoughtfully and generating cleanly.",
  },
  {
    speaker: "Kai",
    mode: "thought",
    text: "If one house can make this much difference... what if every house on Millbrook did the same?",
  },
  {
    speaker: "Kai",
    mode: "speech",
    text: "I'm going to tell everyone. Mrs. Sharma, the Patels, the whole street. We can bring Millbrook back.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "And so begins the return of The Last Green Street. Not with a grand gesture — but with one switch, one panel, one choice at a time.",
  },
  {
    speaker: "Narrator",
    mode: "narration",
    text: "Remember... the planet's future isn't decided by governments or corporations alone. It's decided by YOU. Every switch you flip matters.",
  },
];

export const LEARNING_FACTS_DIALOGUE: Record<string, DialogueLine[]> = {
  ac_bedroom: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "Air conditioners are one of the biggest energy users in any home. Setting the temperature just 2°C higher saves 10% energy. That's huge!",
    },
  ],
  fan_bedroom: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "A fan uses 20 times less energy than an AC. If it's not too hot, a fan is the smarter choice.",
    },
  ],
  fridge_kitchen: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "An open fridge door wastes energy equal to lighting a room for an hour. Such a simple thing to fix!",
    },
  ],
  microwave_kitchen: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "Microwaves are actually more efficient than ovens — but running one with nothing inside is just wasting electricity for no reason.",
    },
  ],
  heater_living: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "This heater eats 2000 watts all by itself! Wearing a sweater instead would save a massive amount of energy.",
    },
  ],
  tv_living: [
    {
      speaker: "Kai",
      mode: "thought",
      text: "Even on standby, TVs and chargers consume 'phantom power.' It adds up to 10% of a household's electricity bill!",
    },
  ],
  solar_panel_1: [
    {
      speaker: "Kai",
      mode: "speech",
      text: "First panel installed! That's 400 watts of clean, free solar energy. The sun doesn't send a bill!",
    },
  ],
  solar_panel_2: [
    {
      speaker: "Kai",
      mode: "speech",
      text: "Two panels! Solar panels last 25 to 30 years with almost zero maintenance. That's decades of free power.",
    },
  ],
  solar_panel_3: [
    {
      speaker: "Kai",
      mode: "speech",
      text: "Three panels generating 1200 watts! In just one hour, enough sunlight hits Earth to power the whole world for a year.",
    },
  ],
  solar_panel_4: [
    {
      speaker: "Kai",
      mode: "speech",
      text: "All four panels are live! India receives massive amounts of sunlight — we could power everything sustainably!",
    },
  ],
};
