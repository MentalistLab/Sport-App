import { LegalScreen } from '../components/LegalScreen';
import { IMPRINT } from '../data/legal';

export default function Impressum() {
  return <LegalScreen doc={IMPRINT} />;
}
