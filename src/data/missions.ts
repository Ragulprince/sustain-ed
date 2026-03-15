import type { Mission } from "../state/missionStore";

export const MISSIONS: Mission[] = [
  {
    id: "mission_investigate",
    title: "Investigate the Neighborhood",
    objectives: [
      {
        id: "obj_look_around",
        text: "Look around the street — something feels wrong",
      },
      {
        id: "obj_notice_sky",
        text: "Notice the discolored sky",
      },
      {
        id: "obj_find_house",
        text: "Find and enter the house at the end of the street",
      },
    ],
  },
  {
    id: "mission_diagnose",
    title: "Diagnose & Fix Energy Waste",
    objectives: [
      {
        id: "obj_find_waste",
        text: "Explore the house and find wasted energy",
      },
      {
        id: "obj_turn_off_3",
        text: "Turn off at least 3 wasteful appliances",
      },
      {
        id: "obj_check_meter",
        text: "Check the energy meter — is it going down?",
      },
      {
        id: "obj_visit_rooftop",
        text: "Head to the rooftop to explore clean energy",
      },
    ],
  },
  {
    id: "mission_netzero",
    title: "The Net Zero Challenge",
    objectives: [
      {
        id: "obj_install_solar",
        text: "Install solar panels on the roof",
      },
      {
        id: "obj_reduce_consumption",
        text: "Reduce consumption below generation",
      },
      {
        id: "obj_achieve_netzero",
        text: "Achieve NET ZERO — watch the sky clear up!",
      },
    ],
  },
];
