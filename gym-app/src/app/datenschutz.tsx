import { LegalScreen } from '../components/LegalScreen';
import { PRIVACY } from '../data/legal';

export default function Datenschutz() {
  return <LegalScreen doc={PRIVACY} />;
}
