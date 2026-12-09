import PageHero from '@chemical/components/PageHero';
import Button from '@chemical/components/Button';
import Seo from '@chemical/components/Seo';

export default function NotFound() {
  return (<><Seo title="Page not found" noindex /><PageHero title="Page not found" text="The page you are looking for has moved or does not exist."><Button to="/">Back to home</Button><Button to="/products" variant="outline">Browse products</Button></PageHero></>);
}
