import type {StaticImageData} from 'next/image';
import calculator from '../images/projects/calculator.webp';
import gouzi from '../images/projects/gouzi-tv.webp';
import transfers from '../images/projects/transfers.webp';
import racks from '../../public/assets/mining2.png';
import machines from '../../public/assets/mining1.png';
import cooling from '../../public/assets/mining3.png';
import monitoring from '../../public/assets/mining4.png';

export type Preview = {src: StaticImageData; alt: string};
type Project = {
  id: string;
  name: string;
  category: 'Software' | 'Infrastructure';
  summary: string;
  stack: string[];
  challenge: string;
  approach: string;
  outcome: string;
  previews: Preview[];
  demo?: string;
  repository?: string;
};

export const projects: Project[] = [
  {
    id: 'gouzi-tv',
    name: 'GouziTV',
    category: 'Software',
    summary: 'A self-hosted platform to search and stream films, TV series and other video from third-party sources.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Samsung Tizen', 'Vercel'],
    challenge:
      'Each third-party source has its own catalogue and categories, so finding one title can mean searching several places. Web players are also hard to use with a TV remote.',
    approach:
      'I started from the open-source LibreTV project, which provides the combined search and the player. I added browsing by genre, region and year, favourites, remote control navigation, a Samsung TV app and a new interface.',
    outcome:
      'One search covers every connected source and groups matching titles together. The same site works on phones, computers and TVs, with no sign-up.',
    previews: [
      {
        src: gouzi,
        alt: 'GouziTV’s category page on a TV, with colourful tiles for films, series, anime and variety shows, and the anime tile selected',
      },
    ],
    demo: 'https://gouzi-tv.vercel.app/',
    repository: 'https://github.com/TaintedOnes/GouziTV',
  },
  {
    id: 'calculator',
    name: 'Finance Calculator',
    category: 'Software',
    summary: 'Mortgage payments, compound interest and leasehold extensions in one place.',
    stack: ['Vue.js', 'Vercel'],
    challenge:
      'A monthly instalment alone doesn’t show how much goes towards interest or how an extra payment changes the balance.',
    approach:
      'I built an amortisation calculator that breaks payments into principal and interest, with inputs for offsets and extra payments. I added compound growth and leasehold extension calculators.',
    outcome:
      'Users can compare repayment schedules, vary compounding frequency and estimate extension costs for residential or commercial property in Kuala Lumpur and Selangor.',
    previews: [
      {
        src: calculator,
        alt: 'The calculator’s opening page asks what it will cost to renew a lease, beside a 3D estate with one plot for each of the 62 years left',
      },
    ],
    demo: 'https://gz-calculator.vercel.app/',
  },
  {
    id: 'transfers',
    name: 'Crypto Bulk Transfer Tool',
    category: 'Software',
    summary: 'A spreadsheet-based workflow for sending USDT to multiple recipients on TRON.',
    stack: ['Vue.js', 'TRC20', 'Vercel'],
    challenge:
      'Sending a batch of payments individually means re-entering recipient details already recorded in a spreadsheet.',
    approach:
      'I built a tool to import transfer data from a spreadsheet, prepare the batch and separate confirmation from submission results.',
    outcome:
      'The tool automates batches of USDT transfers on TRON and lets users review the results in the same workflow.',
    previews: [
      {
        src: transfers,
        alt: 'The transfer tool with two example recipients pasted in, a total of 2.00 USDT and steps to prepare, review and get a receipt',
      },
    ],
    demo: 'https://gz-bulktransfer.vercel.app/',
  },
  {
    id: 'mining',
    name: 'Cryptocurrency Mining Operations',
    category: 'Infrastructure',
    summary: 'From one ASIC to several hundred devices across multiple farms.',
    stack: ['ASIC hardware', 'Monitoring', 'Cold storage'],
    challenge:
      'As the number of machines grew, I needed to keep them running across multiple sites and safeguard the assets they generated.',
    approach:
      'I configured and maintained the mining hardware, monitored device status and managed risk by keeping cryptocurrency in cold wallets.',
    outcome: 'I scaled the operation from one ASIC to several hundred devices and managed multiple farms.',
    previews: [
      {src: racks, alt: 'Two shelves of ASIC miners connected to power strips in the mining facility'},
      {src: machines, alt: 'Close-up of running ASIC miners with fans, network cabling and green status lights'},
      {src: cooling, alt: 'Mining equipment running in a liquid cooling tank'},
      {src: monitoring, alt: 'Device monitoring screen listing worker temperatures and mining status'},
    ],
  },
];
