// Every part of the page the voice guide can show and explain.
// The guide's "show_section" tool scrolls to `target`; "resume" and "certificate" open their pop-ups.
// Keep this in step with the page when a section is added or renamed, then run: npm run voice:agent

export type GuideSection = {
  key: string;
  target: string; // element id on the page, or a pop-up name
  focus?: string; // the main content to bring fully into view after the heading
  name: string;
  about: string; // what the visitor sees there, so the guide can explain it
};

export const guideSections: GuideSection[] = [
  {
    key: "top",
    target: "top",
    name: "Top of the page",
    about:
      "The opening screen. Sai Kiran introduces himself as an AI Full Stack Developer in Hyderabad who built most of the Talenser hiring platform: the website, the backend and an AI voice agent. On the right a live feed shows agents finishing tasks. Buttons go to his work and to the AI agents.",
  },
  {
    key: "how",
    target: "how",
    focus: "how-steps",
    name: "How he works",
    about:
      "His process with a business: start with one process, learn it, automate it, run it next to the team until it is proven, then stay responsible for it after go-live with monitoring, fixes and a monthly report.",
  },
  {
    key: "about",
    target: "builder",
    focus: "talenser",
    name: "About Sai Kiran and his Talenser work",
    about:
      "Sai Kiran's own section: a short video of him, a miniature of his resume, his headline facts (a year at Talenser going from intern to full-time, about eighty percent of the Talenser platform built end to end, and this site), and buttons to view the resume, email him and open LinkedIn. Below it, 'What I built at Talenser': a screenshot of talenser.com that opens the live site, a plain explanation of Talenser (a hiring platform), and a point-by-point list of what he built: the website frontend, the backend, the AI voice agent, job market insights, email automation, blog automation, and testing and release.",
  },
  {
    key: "resume",
    target: "resume",
    name: "His resume",
    about: "Opens his full resume in a pop-up, with a button to download the PDF.",
  },
  {
    key: "certificate",
    target: "certificates",
    name: "Experience certificate",
    about:
      "His experience certificate from Talenser, signed by the founder, covering his work as an AI-native full stack developer on the platform, the AI agents and the automation workflows. It can be opened full size and downloaded.",
  },
  {
    key: "agents",
    target: "agents",
    focus: "agents-demo",
    name: "The three agents",
    about:
      "Three agents for the jobs that eat a team's day: order to invoice, payment collection, and lead to appointment. The visitor picks one and watches it run step by step on sample data, each step ticking off with its log line. Every card also has a 'Try it yourself' link to a separate working demo page with sample data: on the orders page the visitor types a WhatsApp order and watches stock get checked and a GST invoice raised; on the collections page they pick an overdue invoice and how the customer reacts; on the leads page they fill in an enquiry and watch it get scored and booked.",
  },
  {
    key: "walkthrough",
    target: "walkthrough",
    focus: "walkthrough-player",
    name: "Narrated walkthrough",
    about:
      "A five scene video walkthrough with narration and captions: the problem, the idea, the speed, the cost and the partnership. The scenes were generated with Google Veo.",
  },
  {
    key: "savings",
    target: "savings",
    focus: "savings-tool",
    name: "Savings calculator",
    about:
      "Sliders for tasks per day, minutes per task, staff cost per hour and agent cost per task. It works out the hours and money a routine task costs each month, over twenty six working days, and the monthly difference with an agent. It is simple arithmetic on the visitor's own numbers, not a promise.",
  },
  {
    key: "industries",
    target: "industries",
    focus: "industries-list",
    name: "Businesses it suits",
    about:
      "The kinds of businesses the demo agents are set up for. The point is that information comes in, someone acts on it and someone follows up, and that loop is where the hours go whatever the business sells.",
  },
  {
    key: "contact",
    target: "contact",
    focus: "contact-form",
    name: "Call-back form",
    about:
      "A short form at the bottom: name, business name, phone, optional email, where the team loses the most time, and notes. Sai Kiran gets it by email and follows up.",
  },
];
