import * as anchor from "@coral-xyz/anchor";
import { describe, it, expect } from "vitest";

import { BN, Program } from "@coral-xyz/anchor";
import { BankrunProvider, startAnchor } from "anchor-bankrun";
import {PublicKey, Keypair} from "@solana/web3.js"

import {Votingdapp} from "../target/types/votingdapp"
const IDL = require("../target/idl/votingdapp.json")
const votingAddress = new PublicKey("JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H");

describe('voting', () => {
  let context;
  let provider;
  let votingProgram: any;

  beforeAll(async () => {
    context = await startAnchor("", [{name: "votingdapp", programId: votingAddress}], []);
    provider = new BankrunProvider(context);

    votingProgram = new Program<Votingdapp>(
		    IDL,
		    provider
  );

  })

  it('initialize Poll', async () => {
    
    

  await votingProgram.methods.initializePoll(
    new anchor.BN(1),
    "What is your favorite programming language?",
    new anchor.BN(0),
    new anchor.BN(1862520382),
  ).rpc();

  const [pollAddress] = PublicKey.findProgramAddressSync(
    [new anchor.BN(1).toArrayLike(Buffer,"le", 8)],
    votingAddress,
  );

  const poll = await votingProgram.account.poll.fetch(pollAddress);
  console.log(poll);

  expect(poll.pollId.toNumber()).toEqual(1);
  expect(poll.description).toEqual("What is your favorite programming language?");
  expect(poll.pollStart.toNumber()).toBeLessThan(poll.pollEnd.toNumber());

  });

  it("initialize candidate", async () => {
    await votingProgram.methods.initializeCandidate(
      "Rust",
      new anchor.BN(1),
    ).rpc();
    await votingProgram.methods.initializeCandidate(
      "Java",
      new anchor.BN(1),
    ).rpc();

    const [rustAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,"le", 8), Buffer.from("Rust")],
      votingAddress,
    );
    const [javaAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,"le", 8), Buffer.from("Java")],
      votingAddress,
    );

    const rustCandidate = await votingProgram.account.candidate.fetch(rustAddress);
    const javaCandidate = await votingProgram.account.candidate.fetch(javaAddress);
    console.log(rustCandidate);
    console.log(javaCandidate);

    expect(javaCandidate.candidateVotes.toNumber()).toEqual(0);
    expect(rustCandidate.candidateVotes.toNumber()).toEqual(0);
    
  } );

  it("vote test", async () => {
    await votingProgram.methods.vote(
      "Rust",
      new anchor.BN(1)
    ).rpc();
    await votingProgram.methods.vote(
      "Rust",
      new anchor.BN(1)
    ).rpc();
    await votingProgram.methods.vote(
      "Rust",
      new anchor.BN(1)
    ).rpc();
    await votingProgram.methods.vote(
      "Rust",
      new anchor.BN(1)
    ).rpc();
    await votingProgram.methods.vote(
      "Java",
      new anchor.BN(1)
    ).rpc();

    const [rustAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,"le", 8), Buffer.from("Rust")],
      votingAddress,
    );
    const rustCandidate = await votingProgram.account.candidate.fetch(rustAddress);
    expect(rustCandidate.candidateVotes.toNumber()).toEqual(4);

    const [javaAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,"le", 8), Buffer.from("Java")],
      votingAddress,
    );
    const javaCandidate = await votingProgram.account.candidate.fetch(javaAddress);
    expect(javaCandidate.candidateVotes.toNumber()).toEqual(1);


  } );
})