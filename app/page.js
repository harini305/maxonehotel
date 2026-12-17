import Header from '@/components/Header'; import Hero from '@/components/Hero'; import Rooms from '@/components/Rooms'; import Rooftop from '@/components/Rooftop';
import Culture from '@/components/Culture'; import Spa from '@/components/Spa'; import Tours from '@/components/Tours'; import Book from '@/components/Book'; import Motion from '@/components/Motion';
export default function Page() {
  return (<><a className="skip" href="#rooms">Skip to content</a><Header /><main><Hero /><Rooms /><Rooftop /><Culture /><Spa /><Tours /><Book /></main><Motion /></>);
}
