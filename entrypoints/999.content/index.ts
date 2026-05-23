import './style.css';
import { initialize999Cleaner } from '../../src/content/initialize-999-cleaner';

export default defineContentScript({
  matches: ['https://999.md/*', 'https://www.999.md/*'],
  runAt: 'document_idle',
  main(ctx) {
    void initialize999Cleaner(ctx);
  },
});
