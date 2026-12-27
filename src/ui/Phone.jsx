import React from "react";
import { useHint } from "./hint.jsx";
import {
  ArrowRight,
  Check,
  Clock3,
  Gift,
  Heart,
  Home,
  PackageCheck,
  Search,
  Share2,
  ShoppingBag,
  UserRound,
} from "lucide-react";

// The device shows only what a customer or an invited friend would see.
export const journey = [
  { id: "delivered", label: "Order delivered", actor: "Member" },
  { id: "invite", label: "Share an invitation", actor: "Member" },
  { id: "welcome", label: "Use the benefit", actor: "Invited friend" },
  { id: "pending", label: "Reward pending", actor: "Member" },
  { id: "loop", label: "Invite someone new", actor: "New member" },
];

const screens = [
  {
    banner: "Your running shoes arrived",
    kicker: "Invite a friend",
    title: "Know someone who would love this too?",
    text: "Your friend gets $10 off a first order. You get $10 in credit after it is delivered and kept.",
    action: "Create my invitation",
    icon: PackageCheck,
  },
  {
    banner: "Your personal link is ready",
    kicker: "Share it your way",
    title: "One link, one friend at a time.",
    text: "Choose where to share. We never read your contacts or send anything for you.",
    action: "Preview the message",
    icon: Share2,
  },
  {
    banner: "A friend invited you",
    kicker: "Welcome",
    title: "$10 off your first order.",
    text: "Valid on a first order over $60. The benefit is already in your bag.",
    action: "Go to my bag",
    icon: ShoppingBag,
  },
  {
    banner: "Your friend's order is on the way",
    kicker: "Almost there",
    title: "Your credit is waiting.",
    text: "We release it when the order is delivered and the return window closes.",
    action: "See the conditions",
    icon: Clock3,
  },
  {
    banner: "Your credit was released",
    kicker: "Now it is your turn",
    title: "Enjoyed it? Pass it on.",
    text: "You joined through an invitation. You can now invite someone new under the same conditions.",
    action: "Create my invitation",
    icon: Gift,
  },
];

export function Phone({ step, onNext }) {
  const screen = screens[step];
  const Icon = screen.icon;
  return (
    <div
      className="phone"
      aria-label={`Prototype screen: ${journey[step].label}`}
    >
      <div className="phone-status">
        <strong>9:41</strong>
        <span />
      </div>
      <div className="phone-top">
        <strong>Sports store</strong>
        <span>
          <Search size={17} />
          <ShoppingBag size={17} />
        </span>
      </div>
      <p className="phone-banner">
        <Check size={14} />
        {screen.banner}
      </p>
      <div className="phone-art">
        <Icon size={56} strokeWidth={1.4} />
      </div>
      <div className="phone-body">
        <small>{screen.kicker}</small>
        <h4>{screen.title}</h4>
        <p>{screen.text}</p>
        {step === 0 && (
          <div className="phone-pair">
            <span>
              <small>For your friend</small>
              <b>$10 off</b>
            </span>
            <span>
              <small>For you</small>
              <b>$10 credit</b>
            </span>
          </div>
        )}
        {step === 1 && (
          <div className="phone-link">store.example/i/your-link</div>
        )}
        {step === 2 && (
          <div className="phone-lines">
            <span>
              Items<b>$84</b>
            </span>
            <span>
              Welcome benefit<b>−$10</b>
            </span>
            <span>
              Total<b>$74</b>
            </span>
          </div>
        )}
        {step === 3 && (
          <ol className="phone-steps">
            <li className="done">Order placed</li>
            <li className="now">On the way</li>
            <li>Return window closes</li>
            <li>Credit released</li>
          </ol>
        )}
        {step === 4 && <div className="phone-link">Credit available: $10</div>}
        <button type="button" onClick={onNext}>
          {screen.action}
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="phone-tabs">
        <span>
          <Home size={17} />
          Home
        </span>
        <span>
          <Heart size={17} />
          Saved
        </span>
        <span className="now">
          <UserRound size={17} />
          Account
        </span>
      </div>
    </div>
  );
}

export function JourneySteps({ step, onSelect, hints = {} }) {
  const bind = useHint();
  return (
    <ol className="journey-steps">
      {journey.map((item, index) => {
        const props = bind(hints[item.id]);
        return (
          <li key={item.id}>
            <button
              type="button"
              className={
                index === step ? "is-active" : index < step ? "is-done" : ""
              }
              aria-current={index === step ? "step" : undefined}
              {...props}
              onClick={(event) => {
                props.onClick?.(event);
                onSelect(index);
              }}
            >
              <i>{index < step ? <Check size={15} /> : index + 1}</i>
              <span>
                <strong>{item.label}</strong>
                <small>{item.actor}</small>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
