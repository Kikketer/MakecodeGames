import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtArcadePlayingCards: ExtensionDoc = {
  owner: "robo-technical-group",
  repo: "pxt-arcade-playing-cards",
  displayName: "Playing Cards",
  packageSlug: "github:robo-technical-group/pxt-arcade-playing-cards",
  description: "Create, shuffle, and deal standard or custom decks of playing cards for card games in MakeCode Arcade.",
  visual: { kind: "makecode-demo", url: "https://cdn.makecode.com/api/06477-59658-17680-87628/thumb", alt: "MakeCode demo thumbnail for Playing Cards", sourceUrl: "https://arcade.makecode.com/06477-59658-17680-87628" },

  tools: [
    {
      slug: "create-deck-simple",
      title: "create deck",
      blockId: "playing_cards_create_deck_simple",
      blockString: "create deck || of type %deckType with %numJokers jokers",
      group: "Shoes (Decks)",
      weight: 150,
      problem: "You want to create a single card deck for a card game like Euchre, Pinochle, or Poker, optionally adding jokers.",
      whatItDoes: "Creates a single deck of playing cards for the selected deck style with Aces set to high value and an optional number of jokers.",
      parameters: [
        { name: "deckType", type: "DeckType", default: "DeckType.Poker", meaning: "The deck format to build, such as Poker, Pinochle, or Euchre." },
        { name: "numJokers", type: "number", default: "0", meaning: "The number of jokers to add into the deck." },
      ],
      returns: { type: "Shoe", meaning: "A card shoe holding the single deck." },
      example: `let myDeck = PlayingCards.createDeckSimple(DeckType.Poker, 2)
myDeck.shuffle()
let firstCard = myDeck.nextCard`,
    },
    {
      slug: "create-poker-deck",
      title: "create standard poker deck",
      blockId: "playing_cards_create_poker_deck",
      blockString: "create standard poker deck",
      group: "Shoes (Decks)",
      weight: 200,
      problem: "You want to make a game like Blackjack, Solitaire, or War and need a standard 52-card deck ready right away.",
      whatItDoes: "Creates a standard 52-card poker deck with all four suits (Hearts, Spades, Diamonds, Clubs), no jokers, and Aces treated as high.",
      parameters: [],
      returns: { type: "Shoe", meaning: "A card shoe holding a standard 52-card deck." },
      example: `let deck = PlayingCards.createPokerDeck()
deck.shuffle()
let drawnCard = deck.nextCard`,
    },
    {
      slug: "create-shoe-simple",
      title: "create shoe",
      blockId: "playing_cards_create_shoe_simple",
      blockString: "create shoe || of type %deckType with %numDecks decks and %numJokers jokers",
      group: "Shoes (Decks)",
      weight: 100,
      problem: "You are building a casino-style Blackjack game where multiple card decks need to be mixed together into one big dealing stack.",
      whatItDoes: "Creates a shoe combining multiple full decks of cards into a single stack, with Aces set to high value and an optional number of jokers.",
      parameters: [
        { name: "deckType", type: "DeckType", default: "DeckType.Poker", meaning: "The deck format to use, such as Poker, Pinochle, or Euchre." },
        { name: "numDecks", type: "number", default: "3", meaning: "The total number of decks to combine into the shoe." },
        { name: "numJokers", type: "number", default: "0", meaning: "The number of jokers to add into the combined shoe." },
      ],
      returns: { type: "Shoe", meaning: "A card shoe holding all combined decks." },
      example: `let myShoe = PlayingCards.createShoeSimple(DeckType.Poker, 4, 0)
myShoe.shuffle()
let card = myShoe.nextCard`,
    }
  ],
};
