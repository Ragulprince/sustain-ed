export interface Appliance {
  id: string;
  name: string;
  room: "bedroom" | "kitchen" | "living_room" | "rooftop";
  wattage: number;
  isOn: boolean;
  isInteractable: boolean;
  meshName: string;
  tooltipText: string;
  learningFact: string;
}

export const APPLIANCES: Appliance[] = [
  {
    id: "ac_bedroom",
    name: "Air Conditioner",
    room: "bedroom",
    wattage: 1500,
    isOn: true,
    isInteractable: true,
    meshName: "AC_Unit",
    tooltipText: "Air Conditioner — Click to interact",
    learningFact:
      "Air conditioners are one of the biggest energy users in a home. " +
      "Setting the temperature just 2°C higher saves 10% energy.",
  },
  {
    id: "fan_bedroom",
    name: "Ceiling Fan",
    room: "bedroom",
    wattage: 75,
    isOn: true,
    isInteractable: true,
    meshName: "Fan",
    tooltipText: "Ceiling Fan — Click to toggle",
    learningFact:
      "A ceiling fan uses 20× less energy than an AC unit. " +
      "Try using a fan first before switching on the AC!",
  },
  {
    id: "light_bedroom_1",
    name: "Bedroom Light 1",
    room: "bedroom",
    wattage: 60,
    isOn: true,
    isInteractable: true,
    meshName: "Light_Bedroom_1",
    tooltipText: "Light — It's on during the day!",
    learningFact:
      "Switching to LED bulbs saves up to 80% energy compared to " +
      "traditional incandescent bulbs.",
  },
  {
    id: "light_bedroom_2",
    name: "Bedroom Light 2",
    room: "bedroom",
    wattage: 60,
    isOn: true,
    isInteractable: true,
    meshName: "Light_Bedroom_2",
    tooltipText: "Light — No one's using this room!",
    learningFact:
      "Turning off lights when leaving a room is the simplest way " +
      "to save energy.",
  },
  {
    id: "light_bedroom_3",
    name: "Bedroom Light 3",
    room: "bedroom",
    wattage: 60,
    isOn: true,
    isInteractable: true,
    meshName: "Light_Bedroom_3",
    tooltipText: "Light — Click to toggle",
    learningFact:
      "Natural daylight is 100% free. Open those curtains during " +
      "the day instead of keeping lights on!",
  },
  {
    id: "fridge_kitchen",
    name: "Refrigerator",
    room: "kitchen",
    wattage: 150,
    isOn: true,
    isInteractable: true,
    meshName: "Fridge",
    tooltipText: "Refrigerator — The door is open!",
    learningFact:
      "Leaving the fridge door open wastes energy equivalent to lighting " +
      "a room for an hour. Always close it promptly!",
  },
  {
    id: "microwave_kitchen",
    name: "Microwave",
    room: "kitchen",
    wattage: 1200,
    isOn: true,
    isInteractable: true,
    meshName: "Microwave",
    tooltipText: "Microwave — Running with nothing inside!",
    learningFact:
      "Microwaves are actually more energy-efficient than ovens for " +
      "reheating food — they use 75% less energy!",
  },
  {
    id: "tv_living",
    name: "Television",
    room: "living_room",
    wattage: 100,
    isOn: true,
    isInteractable: true,
    meshName: "TV",
    tooltipText: "TV — Playing to an empty room",
    learningFact:
      "Standby power (phantom load) from TVs and chargers can account " +
      "for up to 10% of a household's electricity bill!",
  },
  {
    id: "light_living_1",
    name: "Living Room Light 1",
    room: "living_room",
    wattage: 60,
    isOn: true,
    isInteractable: true,
    meshName: "Light_Living_1",
    tooltipText: "Light — Click to toggle",
    learningFact:
      "Smart lighting systems can reduce energy usage by " +
      "automatically adjusting brightness based on time of day.",
  },
  {
    id: "light_living_2",
    name: "Living Room Light 2",
    room: "living_room",
    wattage: 60,
    isOn: true,
    isInteractable: true,
    meshName: "Light_Living_2",
    tooltipText: "Light — Click to toggle",
    learningFact:
      "If every household replaced one regular bulb with an LED, " +
      "we'd save enough energy to light millions of homes!",
  },
  {
    id: "heater_living",
    name: "Room Heater",
    room: "living_room",
    wattage: 2000,
    isOn: true,
    isInteractable: true,
    meshName: "Heater",
    tooltipText: "Heater — Running on a warm day!",
    learningFact:
      "Room heaters are among the most energy-intensive appliances. " +
      "Wearing a sweater can save an incredible amount of energy!",
  },
  {
    id: "solar_panel_1",
    name: "Solar Panel 1",
    room: "rooftop",
    wattage: -400,
    isOn: false,
    isInteractable: true,
    meshName: "SolarPanel_01",
    tooltipText: "Empty roof space — Install a solar panel?",
    learningFact:
      "One solar panel generates enough electricity in a day to power " +
      "a TV for 10 hours. The sun is free energy!",
  },
  {
    id: "solar_panel_2",
    name: "Solar Panel 2",
    room: "rooftop",
    wattage: -400,
    isOn: false,
    isInteractable: true,
    meshName: "SolarPanel_02",
    tooltipText: "Empty roof space — Install a solar panel?",
    learningFact:
      "Solar panels have no moving parts, so they can last 25-30 years " +
      "with almost no maintenance!",
  },
  {
    id: "solar_panel_3",
    name: "Solar Panel 3",
    room: "rooftop",
    wattage: -400,
    isOn: false,
    isInteractable: true,
    meshName: "SolarPanel_03",
    tooltipText: "Empty roof space — Install a solar panel?",
    learningFact:
      "In just one hour, enough sunlight hits the Earth to power " +
      "the entire world for a full year!",
  },
  {
    id: "solar_panel_4",
    name: "Solar Panel 4",
    room: "rooftop",
    wattage: -400,
    isOn: false,
    isInteractable: true,
    meshName: "SolarPanel_04",
    tooltipText: "Empty roof space — Install a solar panel?",
    learningFact:
      "Countries like India receive massive amounts of sunlight. " +
      "Solar energy could solve our energy needs sustainably!",
  },
];
