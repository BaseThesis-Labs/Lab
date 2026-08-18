import {
  Aside,
  Callout,
  Code,
  Em,
  EssayLayout,
  H2,
  H3,
  ItalicEm,
  Item,
  OrderedList,
  P,
  Strong,
} from './EssayLayout';
import { CoverGraphic } from './synth/CoverGraphic';
import { ReferenceArchitecture } from './synth/ReferenceArchitecture';

export function VerifiedCompute() {
  return (
    <EssayLayout
      meta={{
        index: '002',
        title: 'Verified Compute',
        italicized: ['Verified'],
        authors:
          'Siddhant Saxena · @sidgraph · Ria Picardo · @picardo_ria · Sarthak Kapil · @thesisofsarthak',
        date: 'August 2026',
        reading: '40 min read',
        cover: <CoverGraphic theme="dark" bg="#0A0A0A" scrim={false} />,
        coverAlt:
          'A field of warm off-lattice dots crossing an isometric cube and resolving into cool quantised tiles.',
      }}
    >
      <P dropCap>
        We let a language model write the spreadsheets our users sign their
        names to (monthly MIS packs, two-party reconciliations,
        due-diligence workbooks) without ever trusting it to state a number.
        The model writes ordinary Python. That code runs in a sandbox with
        no network and produces a workbook. A host-side checker then
        re-opens that workbook from a copy it made itself and independently
        re-derives every figure from source. Where the host’s own arithmetic
        agrees with the cell, the value is declassified as DERIVED. Where it
        cannot, the cell reads <Code>[UNVERIFIED]</Code>.
      </P>

      <P>
        The shape is not new. A <Strong>certifying algorithm</Strong> emits,
        alongside its result, a witness that a second and much simpler
        program can check against the original input, which leaves the
        producer outside the trusted computing base entirely: nothing it
        asserts is believed, only re-derived. Verified compilation supplies
        the licence to build on that. A validator you have proved correct,
        wrapped around a producer you have not, yields a guarantee as strong
        as a verified producer would have given you. You are never going to
        verify a language model, and that theorem says you do not have to.
      </P>

      <P>
        What does not survive contact with a language model is who
        nominates the obligations. In proof-carrying code the producer
        chooses what to prove, and the checker stays silent on every region
        the producer declined to mention. For a compiler that is
        reasonable, because the safety policy is fixed in advance. For a
        model it is backwards, because the dominant failure is not a false
        claim but a missing one: the figure it did not think to justify,
        the column it quietly left unmapped. So we inverted the obligation.
        The host enumerates the obligation universe U from the artifact
        itself, coverage is measured against U rather than against whatever
        was declared, and a value nobody mentioned is not an unexamined gap
        but a failure of the proof.
      </P>

      <P>
        Two questions stay separate throughout, because conflating them is
        the standard category error. <Em>Can this code cause harm</Em>{' '}
        bounds the blast radius of arbitrary execution. <Em>May this output
        be believed</Em> bounds the epistemic status of the result.
        Perfectly confined code writes a perfectly wrong workbook. What
        follows is the sandbox, then the verification kernel, then the
        eight things we got wrong on the way, including the release in
        which our verifier quietly began dictating the shape of the
        deliverable.
      </P>

      <H2>The failure mode</H2>

      <P>
        Our users are chartered accountants and CFOs. They ask for a
        monthly MIS pack, a two-party reconciliation, a due-diligence
        workbook. Then they put their name on it and send it to a client.
      </P>

      <P>
        So our failure mode is not “the agent was unhelpful.” It is not
        even “the agent hallucinated a citation.” It is this:
      </P>

      <Callout>
        A number that is wrong, formatted correctly, sitting in a cell
        under a plausible label, in a workbook a partner has already
        signed.
      </Callout>

      <P>
        We treat that as a P0, the same severity as data loss. Everything
        below exists because of that one sentence.
      </P>

      <P>
        The uncomfortable part is that the failure is{' '}
        <Em>invisible at the output layer</Em>. A wrong ₹2.74 crore and a
        right ₹2.74 crore are byte-identical in every way a reviewer, a
        linter, or another language model can cheaply detect. You cannot
        inspect your way out of it after the fact. Correctness has to be
        structural, established <Em>before</Em> the number is allowed to
        exist as a number.
      </P>

      <H2>Rejected approaches</H2>

      <P>
        <Strong>“Make the model more careful.”</Strong> Prompt discipline,
        self-checks, chain-of-thought verification. This reduces the error
        rate and does nothing to the tail. A model that is right 99.5% of
        the time on a 400-cell workbook produces a wrong workbook almost
        every time. Worse, self-checking is correlated with the original
        error: the same misreading that produced the figure produces the
        confirmation.
      </P>

      <P>
        <Strong>“Have a second model check it.”</Strong> An LLM judge is a
        genuine improvement for behavioural questions: did the agent claim
        it sent an email it never sent? We run one for exactly that.
      </P>

      <Aside>
        The post-turn reconciler. Behaviour is the right shape of question
        for a model judge; arithmetic over a ledger is not.
      </Aside>

      <P>
        But for arithmetic over a 500,000-row ledger it is the wrong
        instrument. It is expensive, it is non-deterministic, and its
        failure mode is <Em>agreeing confidently</Em>. We were not willing
        to put a probabilistic checker in front of a deterministic
        question.
      </P>

      <P>
        <Strong>“Sandbox the code and you’re done.”</Strong> This is the
        most seductive one, and the most wrong. A sandbox answers{' '}
        <Em>can this code hurt us?</Em> It says nothing about whether the
        numbers the code produced are correct. Perfectly confined code can
        write a perfectly wrong workbook. Conflating the two is how you end
        up with a system that feels rigorous and isn’t.
      </P>

      <P>
        Those two questions, <Strong>can this code cause harm</Strong> and{' '}
        <Strong>may this output be believed</Strong>, are orthogonal, and
        they need separate machinery. Most of this post is about keeping
        them separate.
      </P>

      <H2>The approach</H2>

      <P>
        The line we settled on, and which is now written into the source:
      </P>

      <Callout>
        <Strong>Execute to build, verify to trust.</Strong> The model is
        never trusted to type a correct number, only to declare how one is
        to be computed.
      </Callout>

      <P>
        Concretely: the model writes ordinary Python, with whatever
        libraries it likes.
      </P>

      <Aside>
        Code rather than a fixed tool schema, because executable actions
        compose, branch and carry intermediate state, and measurably beat
        JSON tool calls on agent benchmarks (Wang et al. “
        <ItalicEm>Executable Code Actions Elicit Better LLM Agents.</ItalicEm>
        ” ICML 2024). The expressiveness is the point, and it is also the
        reason none of it can be trusted, which is what the rest of this
        post is about.
      </Aside>

      <P>
        That code runs in a sandbox with no network, a read-only snapshot
        of the source files, and a private output directory.
      </P>

      <P>
        It writes a workbook. Then the host re-opens that workbook{' '}
        <Em>from a copy it made itself</Em> and independently re-derives
        every figure in it from source.
      </P>

      <Aside>
        Not a proof system, deliberately. Succinct arguments exist for a
        verifier that <Em>cannot</Em> re-run the computation: outsourced
        compute, private inputs, chain state. We hold the sources and
        re-derivation costs milliseconds, so a checker is cheaper than a
        prover and we need neither succinctness nor zero-knowledge.
      </Aside>

      <P>
        Where the host’s own arithmetic agrees with what is in the cell,
        the value is declassified as DERIVED. Where it cannot, the cell
        reads <Code>[UNVERIFIED]</Code>.
      </P>

      <P>The model plans and narrates. The host asserts.</P>

      <ReferenceArchitecture />

      <P>
        One content-addressed snapshot, read twice by two parties that
        share no state. Everything else in this post is detail hanging off
        that fork.
      </P>

      <H3>Prior art</H3>

      <P>
        We did not invent this shape, and the lineage is worth stating,
        because it tells you which parts are load-bearing.
      </P>

      <P>
        The pattern is: do not verify the producer, verify each output.
        Have the producer emit, alongside its result, enough evidence that
        a small separate program can establish the property for itself,
        and put only that small program in the trusted base.
        Proof-carrying code states it for compiled binaries. Certifying
        algorithms state it in the form we actually needed: a complex,
        optimised, untrusted routine emits a witness, and a simple checker
        decides the output from the input and the witness, with the
        producer trusted nowhere at all.
      </P>

      <Aside>
        Blum, M. and Kannan, S. “
        <ItalicEm>Designing Programs that Check Their Work.</ItalicEm>” JACM
        42(1), 1995; McConnell, Mehlhorn, Näher and Schweitzer. “
        <ItalicEm>Certifying Algorithms.</ItalicEm>” Computer Science Review
        5(2), 2011. Their thesis is stronger than ours: for complex
        algorithmic work <Em>only</Em> certifying algorithms are
        satisfactory, because testing is incomplete and verifying the
        optimised implementation is prohibitive.
      </Aside>

      <P>
        There is even a theorem for the composition we wanted. In verified
        compilation, a validator you have proved correct, wrapped around a
        producer you have not, yields an end-to-end guarantee as strong as
        a verified producer would have given you.
      </P>

      <Aside>
        Leroy, X. “
        <ItalicEm>A Formally Verified Compiler Back-End.</ItalicEm>” Journal
        of Automated Reasoning 43(4), 2009. The translation-validation line
        underneath it (Pnueli, Siegel and Singerman, TACAS 1998) is the
        same move: check each run against its own input, rather than
        proving the compiler.
      </Aside>

      <P>
        That result is the licence for putting a language model in the
        middle of a system that has to be right. You are never going to
        verify the model. The theorem says you do not have to. So the
        model is our untrusted optimised producer, and everything
        downstream of it is the checker.
      </P>

      <H3>The inversion</H3>

      <P>
        One property of the classical shape does not survive contact with
        a language model.
      </P>

      <P>
        In proof-carrying code,{' '}
        <Strong>the producer chooses what to prove.</Strong> The checker
        validates the proof it was handed and says nothing about the
        regions of the artifact the producer never mentioned. For a
        compiler that is reasonable: the obligations are a fixed safety
        policy, agreed in advance.
      </P>

      <P>
        For a model it is exactly the wrong default. A model’s
        characteristic failure is not a false claim. It is a missing one:
        the figure it did not think to justify, the column it quietly left
        unmapped. A checker that validates only declared claims is blind in
        precisely the region where the producer was careless, which is
        precisely where the wrong number is.
      </P>

      <P>
        So we kept the shape and inverted the obligation.{' '}
        <Strong>
          The host enumerates the obligation universe from the artifact
          itself
        </Strong>
        , and a value nobody declared is not an unexamined gap but a
        failure. That one change is the difference between a verifier that
        marks the model’s homework and a verifier that grades the
        artifact. Most of the machinery in the rest of this post exists to
        make it affordable.
      </P>

      <H3>One-sided failure</H3>

      <P>
        Every parser and gate in the verification path is written so that
        failure biases toward refusal. The formula evaluator refuses an
        unrecognised function rather than guessing. The money parser
        refuses a locale-ambiguous string rather than picking a magnitude.
      </P>

      <Aside>
        Tolerance comparisons are written the same way round: as a{' '}
        <Em>negated</Em> “within tolerance” test rather than a positive
        “over tolerance” one, so that a <Code>NaN</Code>, which defeats
        every ordinary comparison, <Strong>fails closed</Strong> instead of
        sliding through.
      </Aside>

      <P>
        The property is stated in the source itself: a refusal can only
        cause over-quarantine, never fabrication, so a parser bug is
        always safe-side.
      </P>

      <P>
        This is why the trusted computing base can be small. A verifier
        that must be <Em>complete</Em> has to be trusted everywhere. A
        verifier that is permitted to be <Em>incomplete</Em> only has to be
        trusted where it says yes.
      </P>

      <Aside>
        Static analysis made the same trade in the opposite direction and
        had the honesty to name it: essentially every practical analysis is
        deliberately unsound in specific ways, and the useful move is to
        document the <ItalicEm>soundy core</ItalicEm> rather than claim
        soundness (Livshits et al. “
        <ItalicEm>In Defense of Soundiness: A Manifesto.</ItalicEm>” CACM
        58(2), 2015). Here the polarity flips: the deliberate incompleteness
        sits on the accepting side, where its failure mode is
        over-quarantine.
      </Aside>

      <P>Four things carry the entire correctness guarantee:</P>

      <OrderedList>
        <Item>the host’s own read of the workbook</Item>
        <Item>a four-function formula grammar</Item>
        <Item>
          one strict-decimal money engine, re-exported rather than
          reimplemented
        </Item>
        <Item>the coverage gate</Item>
      </OrderedList>

      <P>
        Everything else in this post is either advisory, or a conjunct
        that can only make the verdict stricter.
      </P>

      <P>Placeholder — continues at md line 204.</P>
    </EssayLayout>
  );
}
