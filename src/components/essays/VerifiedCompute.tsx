import {
  Aside,
  Callout,
  Code,
  EditorsNote,
  Em,
  EssayLayout,
  H2,
  H3,
  ItalicEm,
  Item,
  List,
  OrderedList,
  P,
  Ref,
  ReferenceGroup,
  Strong,
} from './EssayLayout';
import { CoverGraphic } from './synth/CoverGraphic';
import { ReferenceArchitecture } from './synth/ReferenceArchitecture';
import { PipelineDiagram } from './synth/PipelineDiagram';
import { ConfinementLayers } from './synth/ConfinementLayers';
import { KernelDataflow } from './synth/KernelDataflow';
import { MirrorFixpoint } from './synth/MirrorFixpoint';
import { VerdictBlock } from './synth/VerdictBlock';
import { EgressDecision } from './synth/EgressDecision';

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

      <H2>The pipeline</H2>

      <P>
        Ten stages, top to bottom. The hatched band is the single stage at
        which the model’s own code is running. Beside each stage is its
        fail-closed exit, because in this system a refusal is the{' '}
        <Em>designed</Em> outcome whenever a guarantee cannot be
        established, not an error path bolted on afterwards.
      </P>

      <PipelineDiagram />

      <P>
        Three boundaries matter. At <Strong>sandbox entry</Strong>, the
        model’s code and the host’s frozen snapshot pass into confinement.
        At <Strong>sandbox exit</Strong>, artifact bytes come back out and
        are treated as hostile input. At the{' '}
        <Strong>egress boundary</Strong>, the verdict decides what may
        reach a human.
      </P>

      <P>
        Two things about the very first stage are worth more than they
        look.
      </P>

      <P>
        <Strong>When the boundary is off, the tool does not exist.</Strong>{' '}
        The build tool is nested underneath the verification boundary. If
        the verifier is disabled, the builder is not{' '}
        <Em>refused at call time</Em>. It is absent from the model’s tool
        list entirely. There is no state in which a model can execute
        code here and have nothing check the result.
      </P>

      <Aside>
        Removing the capability is a stronger guarantee than denying the
        call, because it cannot be reached by a model that is creative
        about arguments.
      </Aside>

      <P>
        <Strong>
          The turn is marked restricted before anything can fail.
        </Strong>{' '}
        The very first action, ahead of argument parsing, ahead of the
        enablement check, ahead of any output, is to record that this
        turn touched a finance verb. That ordering is deliberate. Every
        subsequent failure path, including “the sandbox isn’t available”
        and “no figure could be tied,” therefore inherits the restriction
        rather than falling out of it. A guard you install <Em>after</Em>{' '}
        the thing that might fail is not a guard; it is a wish.
      </P>

      <H2>Confinement</H2>

      <P>
        The first question, <Em>can this code cause harm</Em>, is the
        well-trodden one, and most of what follows is ordinary
        engineering. Two decisions are worth explaining: what we chose
        not to reuse, and where we removed a capability instead of
        policing it.
      </P>

      <P>
        We did not route this through our general code-execution tool.
        That tool’s child process inherits an import path pointing at the
        live agent tree, which means a build script could import our own
        modules and reach another tenant’s OAuth credentials. On a host
        where one system user serves ~130 profiles, that is an
        exfiltration seam, not a hypothetical.
      </P>

      <P>
        It is also the leg of the problem worth attacking. Agent
        exfiltration needs three things at once: access to private data,
        exposure to untrusted content, and some way to talk to the
        outside. Remove any one and the class closes, and the third is
        the one you can delete structurally rather than police.
      </P>

      <ConfinementLayers />

      <P>
        A few details are worth pulling out, because they are the ones
        that took real debugging.
      </P>

      <P>
        <Strong>
          The empty network namespace is the primary egress control.
        </Strong>{' '}
        The sandbox is created with a fresh network namespace and nothing
        is put in it. There is no network device inside at all: not a
        firewall, not a proxy allow-list, no device to misconfigure. This
        is the oldest rule in confinement wearing modern clothes:
        eliminate the channel, do not filter it.
      </P>

      <Aside>
        Lampson, B. “
        <ItalicEm>A Note on the Confinement Problem.</ItalicEm>” CACM
        16(10), 1973 enumerates the channels and observes that
        confinement means removing them. It also satisfies the hardest of
        Anderson’s reference-monitor properties for free: complete
        mediation is trivial when there is nothing left to mediate.
      </Aside>

      <P>
        <Strong>
          Sibling profile directories are not merely unreadable, they are
          unnameable.
        </Strong>
      </P>

      <Aside>
        Exactly three binds exist: the sealed interpreter environment
        read-only, the frozen sources read-only, and the turn’s output
        directory read-write. Everything else is outside the mount
        namespace.
      </Aside>

      <P>
        <Strong>
          The address-space limit sits <Em>under</Em> the memory ceiling.
        </Strong>{' '}
        The cgroup caps a little above where the in-process limit bites,
        and that gap is deliberate. It is a <Em>diagnosability</Em>{' '}
        choice, not a safety one.
      </P>

      <Aside>
        Hitting the in-process limit first raises a clean, readable
        out-of-memory error the model can repair against; hitting the
        cgroup first produces a silent kill and no message at all. The
        same instinct is why fork-bomb protection is a task limit plus
        the process namespace rather than a per-user process limit, which
        is system-wide and would break legitimate threaded builds.
      </Aside>

      <P>
        <Strong>
          The newer thread-clone returns “not implemented”, not “not
          permitted”.
        </Strong>
      </P>

      <Aside>
        Deny it outright and the C library’s thread path fails, so
        nothing threads. Return “not implemented” and it falls back to
        the older call, which is allowed. That one-line distinction is
        the difference between “threads don’t work in the sandbox” and
        “threads work fine.” We found this the expensive way; it is in
        fact a documented compatibility requirement, which is its own
        small lesson about reading the sandboxing literature before
        writing the sandbox.
      </Aside>

      <P>
        <Strong>A filter that fails to compile refuses the spawn.</Strong>{' '}
        The syscall belt is mandatory, not best-effort. If we cannot
        install it, we do not run the build at all.
      </P>

      <H3>Source staging</H3>

      <P>
        Every declared source resolves through the workspace read-root. A
        sibling path or a parent traversal is refused, and{' '}
        <Strong>the bytes are never copied into the sandbox</Strong>.
        Files land read-only.
      </P>

      <Aside>
        A content sniff normalises a workbook that is really XLSX but
        named <Code>.xls</Code>.
      </Aside>

      <P>
        We also extract every formula in the source into a sidecar the
        sandbox can read, capped at 500,000 cells against a hostile
        workbook. This lets the model <Em>preserve</Em> a client’s
        cross-sheet link structure instead of flattening it to values.
        That extraction <Strong>fails open</Strong>: on any error it
        returns nothing, because missing metadata must never block a
        build.
      </P>

      <P>
        One guard exists purely to stop laundering. Staging refuses a
        previously produced artifact whose recorded status is not
        verified, so you cannot feed an unverified figure into a second
        build to wash it.
      </P>

      <H3>The artifact return path</H3>

      <P>
        The result crosses back as a file, not an inherited pipe. This
        surprises people. The reasoning: the result is untrusted and
        re-verified host-side <Em>regardless</Em>, so using a file
        removes a fragile dependency on a descriptor surviving the exec.
      </P>

      <P>
        The parent opens it without following symlinks (a child-planted
        symlink at that path is refused, not dereferenced) and reads
        under a hard size cap so a hostile result cannot exhaust the
        parent.
      </P>

      <H3>Two confused deputies</H3>

      <P>
        The first is a <Strong>write</Strong>.
      </P>

      <Aside>
        The shape is Hardy’s: a component with more authority than its
        caller is induced to wield it on the caller’s behalf. Hardy, N. “
        <ItalicEm>The Confused Deputy.</ItalicEm>” ACM SIGOPS Operating
        Systems Review, 1988.
      </Aside>

      <P>
        Recalculation shells out to headless LibreOffice, which converts
        and moves the file in place. The name it operates on comes from
        the <Em>child’s</Em> manifest. An absolute path, a parent
        traversal, or an intermediate directory symlink could make that
        in-place move overwrite a sibling profile’s workbook. Fix:
        resolve the name through a descriptor-anchored open beneath the
        output root first, and recalculate only the host-confirmed path.
      </P>

      <P>
        The second is a <Strong>read</Strong>. A child-planted symlink
        pointing at another profile’s token database would turn a naive
        resolve-then-open into an exfiltration oracle. Fix: resolution
        pinned beneath the root, then a copy <Strong>by descriptor</Strong>{' '}
        into a host-private directory the child never had write access
        to.
      </P>

      <Aside>
        Symlink following disabled where the kernel supports it,
        otherwise a portable component-by-component walk that rejects
        parent traversal and raises on any symlink; then a check on the
        open descriptor that it is a regular file.
      </Aside>

      <P>
        Both fixes are one rule: <Strong>a name is not an authority.</Strong>{' '}
        Handing a filename to a privileged component is designation.
        Treating it as permission to act on whatever it resolves to is
        the bug.
      </P>

      <Aside>
        Miller, Yee and Shapiro. “
        <ItalicEm>Capability Myths Demolished.</ItalicEm>” 2003. Their
        phrase is “no designation without authority”. Anchoring on
        descriptors is how you keep the two apart in a filesystem API
        designed to conflate them.
      </Aside>

      <P>
        When a path is refused, no byte is ever read from it. The refusal
        is itself a conjunct of the final verdict, so a workbook that
        could not be captured safely cannot be declared verified.
      </P>

      <H2>The verification kernel</H2>

      <P>
        Confinement bounds the blast radius. It says nothing about whether
        the numbers are right. This half is where that question gets
        answered, and where the inversion above stops being a doctrine and
        becomes machinery.
      </P>

      <KernelDataflow />

      <P>
        One term first, because the rest of this section is built on it. A{' '}
        <Strong>tie</Strong> is a per-cell provenance claim: a declaration
        that the value in this artifact cell was derived from that region
        of that source, by that operation. It is the certificate in the
        certifying-algorithm sense. The model emits it alongside the
        workbook, and it is never evidence; it only tells the checker where
        to look.
      </P>

      <H3>Snapshot capture</H3>

      <P>
        <Strong>The model never supplies bytes.</Strong> It references
        sources by a <Em>logical alias</Em>, and it never supplies a hash
        either. It points at files the host froze. The host captures each
        referenced file into a snapshot keyed by a content hash{' '}
        <Em>it</Em> computed, then remaps every declared tie’s alias onto
        that hash.
      </P>

      <P>
        <Strong>Capture is a dual pass</Strong>: cached values first,
        formula text and defined names second. An uncached cell is
        recorded as <Em>absent</Em>, never as zero. Completeness is
        checked by ordinal and column <Em>identity</Em>, not by count, and
        the snapshot is structurally unusable until that check passes.
      </P>

      <Aside>
        There is also an out-of-memory refusal raised <Em>before</Em>{' '}
        dense allocation if declared dimensions exceed four million cells.
      </Aside>

      <P>
        <Strong>Self-verification is unrepresentable.</Strong> Three
        guards make sure “source” can never resolve to the artifact’s own
        cells.
      </P>

      <Aside>
        Artifact aliases are kept out of the resolver’s alias map, and
        there are redundant refusals if a source hash turns up in the
        captured-artifact set: one for per-cell ties, one for the mirror
        construction.
      </Aside>

      <P>
        Verifying a workbook against itself is not discouraged; it cannot
        be expressed.
      </P>

      <H3>Declassification</H3>

      <P>
        There is exactly one route from untrusted to trusted, and it is
        append-only and host-side. It stamps a kind of trust: <Em>derived</Em>,
        where the host re-derived the value itself, or{' '}
        <Em>asserted by source</Em>, where it could only read it.
      </P>

      <P>
        Read as an information-flow system, the model operates entirely
        inside a tainted label and there is exactly one declassification
        point, which it cannot call.
      </P>

      <Aside>
        Sabelfeld, A. and Myers, A. C. “
        <ItalicEm>Language-Based Information-Flow Security.</ItalicEm>” IEEE
        Journal on Selected Areas in Communications, 2003. What carries the
        weight here is not the lattice but the arity: one declassifier,
        host-side, append-only.
      </Aside>

      <P>
        That is what “the host asserts” means mechanically rather than
        rhetorically.
      </P>

      <P>
        The declassification literature asks four questions of any release
        point. They are worth answering in order, because a design that
        cannot answer them is usually releasing more than it thinks:
      </P>

      <Aside>
        Sabelfeld, A. and Sands, D. “
        <ItalicEm>Dimensions and Principles of Declassification.</ItalicEm>”
        CSFW 2005. Their non-occlusion principle is the sharpest test of
        whether a single declassifier is genuinely single: no surrounding
        code may mask what a release actually releases.
      </Aside>

      <List>
        <Item>
          <Strong>what</Strong>: only values the host re-derived for itself
        </Item>
        <Item>
          <Strong>who</Strong>: the host; the model has no handle on the
          function
        </Item>
        <Item>
          <Strong>where</Strong>: one append-only call site
        </Item>
        <Item>
          <Strong>when</Strong>: this turn, freshly computed, never
          replayed from disk
        </Item>
      </List>

      <P>
        The fourth is the one systems quietly get wrong, and it has a
        section of its own further down.
      </P>

      <H3>The decidable fragment</H3>

      <P>
        Host re-derivation is only possible over formulas the host can
        itself evaluate. Our evaluator admits a deliberately decidable
        fragment: pure arithmetic over cell references, and a whitelist of{' '}
        <Strong>four functions</Strong>, <Code>SUM</Code>, <Code>MIN</Code>,{' '}
        <Code>MAX</Code> and <Code>ABS</Code>.
      </P>

      <P>
        Everything else refuses: defined names, barewords,
        external-workbook references, non-artifact sheet references, every
        unlisted function. Evaluation never falls back to reading the
        grid. It refuses <Em>before</Em> evaluating on an absent leaf,
        where the comment in our own source says “refusing to assume 0”,
        and on self-reference, division by zero, and non-finite results.
      </P>

      <P>
        Refusing to evaluate <Code>VLOOKUP</Code> is a <Strong>feature</Strong>.
        Because a refusal can only over-quarantine, every defect in the
        fragment is safe-side, and the TCB stays small enough to actually
        audit. Every extension to the fragment enlarges the surface that
        has to be correct. That trade should be made consciously, once,
        rather than by accretion.
      </P>

      <H3>Strict-decimal arithmetic</H3>

      <P>
        Independent re-summation runs through a strict-decimal path
        deliberately different from whatever the agent ran. Critically it
        is <Strong>not reimplemented</Strong> for this purpose. It is
        re-exported from our reconciliation harness, and the same engine
        backs claim parsing and the egress gate’s second derivation, so
        re-verification is never a weaker parallel path.
      </P>

      <P>It fails closed three ways:</P>

      <List>
        <Item>an uncached cell raises</Item>
        <Item>
          a value-bearing non-money cell (<Code>"n/a"</Code>, a
          locale-ambiguous string) raises rather than being silently
          treated as zero
        </Item>
        <Item>only a genuine blank contributes zero</Item>
      </List>

      <P>
        Indian lakh/crore grouping is accepted. Accounting negatives are
        accepted. <Code>9.999,50</Code> is rejected outright rather than
        guessed at, because guessing wrong there is a 1000× error and we
        have seen exactly that incident.
      </P>

      <H3>The coverage predicate</H3>

      <P>
        This is the part that is easy to under-read, so we will state it
        as plainly as we can.
      </P>

      <P>
        <Strong>
          The obligation universe U is enumerated by the host, from the
          artifact.
        </Strong>{' '}
        Not declared by the model. Every value-bearing cell across every
        sheet, and the sheet set is host-derived, so a build carrying five
        sheets while declaring one hides nothing.
      </P>

      <P>
        A cell counts as value-bearing if its cached value parses as
        money, <Strong>or</Strong> it is an uncached formula,{' '}
        <Strong>or</Strong> it is an error string. Those last two must
        stay in the universe, otherwise an untied formula figure rides
        out.
      </P>

      <P>Consequences:</P>

      <List>
        <Item>
          An{' '}
          <Strong>
            undeclared value cell is simply an uncovered cell
          </Strong>
          , and any uncovered cell fails the entire deliverable.
        </Item>
        <Item>
          Only a tie the host re-derived for itself contributes coverage.
          A cell that matched what the model claimed but could not be
          traced to source, written but not tied, covers nothing.
        </Item>
        <Item>
          An empty workbook is <Strong>not</Strong> a vacuous pass: the
          gate requires a non-empty universe as well as no uncovered
          cells.
        </Item>
        <Item>
          A <Code>material</Code> scope flag reports its own coverage
          separately while full-workbook coverage stays visible and still
          governs. A scope flag can never shrink the host-owned universe.
        </Item>
      </List>

      <P>
        Compare to classical proof-carrying code, which checks the claims
        a producer <Em>chose</Em> to make (Necula, G. C.,{' '}
        <ItalicEm>Proof-Carrying Code</ItalicEm>, POPL 1997).
      </P>

      <P>
        Here the checker enumerates the obligation universe from the
        object itself. <Strong>
          The producer’s silence is not a gap in the proof. It is a
          failure of it.
        </Strong>
      </P>

      <Aside>
        We went looking for an existing name for this inversion and did
        not find one. The closest deployed analogue we know is XBRL’s
        notion of a complete calculation set, where the context required
        for a statement is taken to contain every fact needed to make its
        calculations complete. If it has a name in the literature, we
        would like to be told it.
      </Aside>

      <H2>The mirror construction</H2>

      <P>
        A four-function grammar sounds uselessly restrictive for a real
        client workbook. It would be, except for one construction.
      </P>

      <MirrorFixpoint />

      <P>
        <Strong>Wall 1</Strong> proves that a hidden mirror tab inside the
        artifact is a <Em>key-identity bijection</Em> onto the source
        column: matched data-region row counts, set-equal keys in both
        directions, per-key equality to the paisa. It refuses on uncached,
        non-money, blank-key or duplicate-key rows. After Wall 1, those
        mirror cells carry the <Strong>source</Strong> values, not the
        artifact’s.
      </P>

      <P>
        <Strong>Wall 2</Strong> runs a re-derivation fixpoint seeded from
        those source-pinned values. A covered cell’s <Em>re-derived</Em>{' '}
        value, never its cache, is threaded forward, so a forged cached
        value disagrees and never grounds. A leaf not yet grounded in a
        source-derived value never grounds.
      </P>

      <P>
        A formula outside the grammar simply falls out of the covered set:
        not evaluated, not guessed, and{' '}
        <Strong>not removed from the obligation universe</Strong>. The
        workbook still cannot be declared verified while it is untied.
      </P>

      <P>
        Stated generally:{' '}
        <Strong>
          pin one region to source by a machine-checkable bijection, then
          admit only derivations in a fragment the host can re-execute.
        </Strong>{' '}
        One anchor makes an arbitrarily large derived region verifiable,
        transitively, without enlarging the TCB. It is the spreadsheet
        instance of a trusted root plus a verified derivation chain.
      </P>

      <P>
        The catch, which cost us a release, is in the next section: for a
        while we made that mirror tab <Em>mandatory</Em>, and in doing so
        let the verifier start dictating the shape of the deliverable.
      </P>

      <H2>The verdict conjunction</H2>

      <P>
        Beyond the value kernel there are further tiers: structural
        identities (face-statement cells must be formulas, not hardcoded
        literals), concept bindings (seven-field tuples on ties), declared
        statement checks (host-recomputed accounting identities and
        trial-balance coverage), a workbook contract, link preservation,
        and an always-on sanity check we will come to in a moment.
      </P>

      <VerdictBlock />

      <P>
        Two structural consequences follow from conjunction. One is
        welcome: because each term can only shrink the verified set, a new
        tier is always safe to add. The other is the central operational
        tension of the whole system, and we will come back to it, because
        “safe to add” and “free to add” are not the same sentence.
      </P>

      <P>
        One detail in the tiers is worth calling out as harness design.
        When the statement checks fail because a formula cell has no
        cached value, that is reclassified as an <Strong>environment</Strong>{' '}
        condition, a missing recalculation engine, and explicitly does{' '}
        <Em>not</Em> charge the model’s repair budget. A repair loop
        converges only if blame is attributed correctly. Charge the model
        for an environment fault and it thrashes; charge the environment
        for a model fault and it never repairs.
      </P>

      <H3>The unconditional tier</H3>

      <P>
        Every tier described so far has a precondition. The structural
        tier waits for a sheet name it recognises. The statement checks
        wait for the model to declare that it wants them. That is an
        uncomfortable property for a verifier, and it is one of the
        mistakes below.
      </P>

      <P>
        So the most recent tier has no precondition at all. It is always
        on: no flag, no declaration, no per-cell ties, no formula
        requirement, and it never writes to the workbook. It detects a
        financial-statement workbook from its own shape, then checks the
        two numbers that actually matter:
      </P>

      <List>
        <Item>
          <Strong>the balance sheet balances</Strong>: total assets against
          total equity and liabilities, matched conservatively and
          compared in strict decimal
        </Item>
        <Item>
          <Strong>the trial balance nets to zero</Strong>
        </Item>
      </List>

      <P>
        That is a much weaker claim than the value kernel makes, and it
        proves nothing about where any figure came from. But it fires on
        every statement workbook we produce, including and especially the
        ones where the model declared nothing at all. It catches the
        failure that was otherwise shipping silently: a workbook whose
        figures nobody could tie <Em>and</Em> whose balance sheet does not
        balance.
      </P>

      <H3>Severity by fixability</H3>

      <P>
        The interesting part of that tier is not what it checks but how it
        grades what it finds.
      </P>

      <P>
        A rebuild can fix a balance sheet that does not balance while its
        trial balance is clean. That is arithmetic the build got wrong. A
        rebuild <Em>cannot</Em> fix a source trial balance that does not
        net to zero; the client’s own data is unbalanced, and asking the
        model to try again is asking it to launder someone else’s error.
        Nor can it fix “I could not confidently locate the totals”, which
        is the checker’s uncertainty, not the build’s fault.
      </P>

      <P>
        So the first is a <Strong>hard</Strong> failure that fails the
        verdict and is bounded by the attempt limit. The other two are{' '}
        <Strong>soft</Strong>: surfaced to the user, never routed to
        repair, never a false fail.
      </P>

      <P>
        We arrived at this the expensive way. The tiers that caused our
        worst verification loops were structural gates that a rebuild had
        no power over, and the loop dutifully rebuilt anyway. The rule we
        now hold to:{' '}
        <Strong>
          grade a failure by whether the party you are about to charge for
          it can actually fix it.
        </Strong>
      </P>

      <P>
        There is a formal cousin. Gradual typing assigns <Em>blame</Em> to
        the component whose contract was violated, so a failure names a
        responsible party instead of merely occurring (Wadler and Findler,{' '}
        <ItalicEm>Well-typed Programs Can’t Be Blamed</ItalicEm>, ESOP
        2009).
      </P>

      <P>
        Applying blame calculus to an agent repair loop, deciding whose
        budget a failed attempt should charge, appears to be unstudied,
        which is odd, given that it decides whether the loop converges or
        spins. A checker that reports severity by how much it dislikes
        something, rather than by who can act on it, will build you an
        infinite loop eventually.
      </P>

      <H3>Consistency versus coverage</H3>

      <P>
        The same tier gave us something we did not anticipate needing: a
        workbook can now report <Em>internal consistency</Em> separately
        from <Em>source coverage</Em>.
      </P>

      <P>
        A statement workbook whose figures cannot be tied to source but
        which balances internally is a meaningfully different object from
        one that neither ties nor balances. Before, both were{' '}
        <Code>[UNVERIFIED]</Code> and a reader could not tell them apart.
        Since we cannot always block (see below), the least we can do is
        make the label carry more than one bit.
      </P>

      <H2>Egress mediation</H2>

      <EgressDecision />

      <P>
        Three branches: verified artifacts are copied into a durable
        workspace directory; unverified ones may be released only if the
        call asks <Em>and</Em> the profile permits, with a loud label;
        otherwise quarantine.
      </P>

      <P>
        <Strong>Authorisation is held in memory, for one turn.</Strong> Our
        three send tools consult a guard that recognises a scratch path by
        a component prefix in its resolved path, and admits it only if it
        is present in a set the gate populated this turn.
      </P>

      <P>
        <Strong>
          The durable record of the same status is deliberately not
          consulted
        </Strong>
        , because it lives under a root the model can write. A forged
        entry would otherwise bless an untied artifact. That was the
        security lesson of our durable-egress change, and it generalises:{' '}
        <Em>a record is not a capability.</Em>
      </P>

      <P>
        <Strong>A number can also leave in a sentence.</Strong> There is a
        second egress boundary that is easy to forget, because it carries
        no file. Unbacked money claims in the model’s own prose are
        rewritten inline as unverified, with a host-minted footer, by the
        same money engine that backs the kernel. Blocking the workbook
        while the covering email states the figure in plain text would
        have been a very expensive kind of theatre.
      </P>

      <H2>Evidence without authority</H2>

      <P>
        Every attempt is stored: the request, the frozen sources, the
        declared expectations, the build script, the run log, the per-tier
        verification object, the failures, the output. All under a
        host-minted job id that is never a model-supplied filename.
      </P>

      <P>
        And then the job record sets its own verified field to nothing on
        load, with a comment saying why: it is display and diagnostics,
        never trust. A resume reloads <Strong>inputs only</Strong> and
        re-verifies from scratch against the frozen sources, so a forged
        verified flag on disk authorises nothing.
      </P>

      <P>
        <Strong>Persist everything; authorise nothing.</Strong> Most
        systems cache the verdict. This one caches only the evidence. If
        you build a long-horizon agent system, we think this is the single
        cheapest correctness property you can adopt: make the durable
        store a diagnostic artifact rather than a source of authority, and
        re-establish authority in-process every time.
      </P>

      <H2>Mistakes and open problems</H2>

      <P>
        We would rather write this section than have someone else write it
        about us.
      </P>

      <H3>Conjunctive false refusal</H3>

      <P>
        Eight independent conjuncts must all hold. Each is individually safe
        to add. That is the seductive part, and it is true. But if each
        passes 90% of <Em>legitimate</Em> builds, the conjunction passes
        about 43%.
      </P>

      <P>
        This is not hypothetical. We added an always-on self-audit tier and
        reverted it a week later after it caused diagnostic-workbook loops
        on a real MIS build. On the pilot profile we switched off{' '}
        <Em>both</Em> the link-preservation gate and repair-until-verified
        after they interlocked over a source carrying 1,404 cross-sheet
        links.
      </P>

      <Aside>
        The link gate fired on the model’s inspection builds, and the repair
        loop trapped it re-running each failed inspection.
      </Aside>

      <P>
        We could have read this off a shelf. Static analysis learned it
        commercially two decades ago: past roughly a{' '}
        <Strong>30% false-positive rate</Strong> developers stop believing
        the tool, real findings get lost among the false ones, and low trust
        makes the next genuine finding easier to wave away as noise.
      </P>

      <Aside>
        Bessey et al. “
        <ItalicEm>
          A Few Billion Lines of Code Later: Using Static Analysis to Find
          Bugs in the Real World.
        </ItalicEm>
        ” CACM 53(2), 2010. That is Coverity’s own stated tolerance, and
        among the best-evidenced numbers in software engineering.
        Third-party surveys put the abandonment band lower, at 10–20%; plan
        against the lower one.
      </Aside>

      <P>
        What worked there was not better checkers. It was to stop gating:
        surface findings at the moment of change as advisory annotations
        with a feedback loop, and delete any analysis that overruns its
        false-positive budget.
      </P>

      <Aside>
        Sadowski et al. “
        <ItalicEm>
          Tricorder: Building a Program Analysis Ecosystem.
        </ItalicEm>
        ” ICSE-SEIP 2015. Meta’s Infer deployment reports the same
        conclusion under the name diff-time deployment.
      </Aside>

      <P>
        Our current resolution is to leave unverified release enabled
        across the fleet. The honest reading:{' '}
        <Strong>
          for the artifact path, the gate currently functions as a
          labeller rather than a blocker.
        </Strong>{' '}
        A workbook that cannot be tied is delivered with a loud unverified
        label rather than withheld.
      </P>

      <P>
        That may well be the right product call: a workbook that doesn’t
        match the client’s template is worthless regardless of its
        provenance footer. But it relocates part of the guarantee from the
        mechanism to a human reading a label, and it should be said out
        loud rather than assumed.
      </P>

      <Aside>
        The prose surface is unaffected: unbacked money claims in the
        covering message are still rewritten inline.
      </Aside>

      <P>
        The general law, for anyone building something similar:{' '}
        <Strong>
          every tier you AND into a verdict must be near-perfectly precise
          on legitimate inputs, or the aggregate false-refusal rate forces
          a release valve, and the release valve dissolves the guarantee
          you built the tiers for.
        </Strong>
      </P>

      <P>
        There is a better discipline available than the one we are
        practising, and it comes from the same place: choose the
        incompletenesses deliberately and write them down, instead of
        discovering them as production incidents.
      </P>

      <Aside>
        The soundiness argument again: name the core you actually hold
        rather than the one you would like to claim. Our version would be
        a written statement of which tiers are permitted to refuse a
        legitimate build and why, rather than a fleet flag that switches
        the question off.
      </Aside>

      <H3>The verifier shaped the artifact</H3>

      <P>This is the mistake we would most like other people to avoid.</P>

      <P>
        The mirror construction is genuinely good. It is also{' '}
        <Em>convenient for the checker</Em>, and we made it structural: for
        a period, a statement workbook had to carry our audit tabs (the
        hidden mirror, a normalised trial balance, a quality-check sheet)
        or it failed the structural tier outright.
      </P>

      <P>
        Consider what that means for a user who uploads their own template
        and asks for it filled in. The workbook they receive either has
        extra tabs they did not ask for, or the system reports their own
        template as failing verification. Neither is a defensible answer.
        The verifier had quietly stopped verifying the artifact the user
        wanted and started verifying the artifact it preferred.
      </P>

      <P>
        We backed it out. Those tabs are now optional, their absence never
        fails the gate, and the build instruction says in as many words
        never to restructure the user’s template to satisfy verification.
        The anti-fabrication checks that actually protect the number, the
        hardcoded-literal check and the coverage gate, were untouched by
        the change, which is the tell that the requirement was never
        load-bearing for correctness in the first place.
      </P>

      <P>
        What we lost is real. A template-matched workbook of live
        cross-sheet formulas, with no cached values and no mirror to
        anchor them, passes the structural tier and fails coverage. It
        ships labelled unverified. The honest framing is that we traded a
        verification we could enforce for a deliverable the user could
        actually use, and we would make the same trade again, but it
        should be a trade you make deliberately, not one you discover.
      </P>

      <H3>Inert declarations</H3>

      <P>
        For a while the model could declare a verification contract for
        its workbook and have it recorded, telemetered, surfaced, and
        drive no verifier whatsoever. It was inert metadata that looked
        exactly like assurance.
      </P>

      <P>
        The worse half: an <Em>empty</Em> contract reported as verified.
        Nothing had been checked, nothing had been declared, and the
        result read as a pass.
      </P>

      <P>
        Both are fixed. A declared contract now compiles into the checks
        that actually run, and an undeclared one reports “no contract
        declared” rather than “verified”. But the class of bug is worth
        naming, because it is easy to ship and hard to see.{' '}
        <Strong>
          If a declaration does not mechanically cause a check to execute,
          it is not documentation. It is a false positive with a schema.
        </Strong>{' '}
        The test is one you can run against your own system this
        afternoon: delete the verifier and see whether anything in the
        output changes.
      </P>

      <H3>Discretionary obligations</H3>

      <P>
        Sort the tiers by what activates them and it is uncomfortable
        reading:
      </P>

      <List>
        <Item>
          <Strong>always-on and unavoidable</Strong>: the sandbox, the
          diagnostic guard, capture refusals, the coverage gate, and now
          the statement sanity check
        </Item>
        <Item>
          <Strong>name-triggered</Strong>: the structural tier activates
          on a sheet-name heuristic. A client template with tabs called{' '}
          <Em>Summary</Em>, <Em>Working</Em>, <Em>Sheet1</Em> is not
          applicable, and the hardcoded-literal check never runs
        </Item>
        <Item>
          <Strong>model-opt-in</Strong>: artifact contracts, the formula
          scan, trial-balance coverage and declared identities
        </Item>
        <Item>
          <Strong>switched off in production</Strong>: concept strictness,
          link preservation, repair-until-verified
        </Item>
        <Item>
          <Strong>model-requested</Strong>: unverified release requires
          the call to ask for it
        </Item>
      </List>

      <P>
        The genuinely unavoidable core is shorter than the tier map
        suggests. The coverage gate is still strong on its own. It is
        what makes an undeclared figure a <Em>failure</Em> rather than an{' '}
        <Em>omission</Em>, and the always-on sanity tier moved one real
        check out of the opt-in column. But the surrounding tiers remain
        closer to opt-in assurance than enforcement.
      </P>

      <P>
        The lesson we are carrying into our next system:{' '}
        <Strong>
          derive the required verification from the declared effect of
          the step, host-side. Never let the agent choose which check
          applies to it.
        </Strong>
      </P>

      <H3>Semantic mapping is unchecked</H3>

      <P>
        A per-cell tie proves faithfulness to source. It does not prove
        the figure was mapped to the right line. Labels, captions and
        period headers are not value cells, so they are outside the
        obligation universe entirely. A figure correctly tied to source
        and sitting under the wrong caption verifies cleanly.
      </P>

      <P>
        When we first wrote this section, the fix was a proposal. An
        accounting identity cannot hold if a balance was classified into
        the wrong bucket, however faithfully each figure was copied;
        assets = liabilities + equity is a semantic check wearing
        arithmetic clothes. Making those identities host-inferred rather
        than conditional on a key the model chose to declare was, we
        said, the highest-leverage change available to us.
      </P>

      <P>
        We built it (that is the unconditional tier above) and it did
        what we hoped. It converted an opt-in assurance into an enforced
        one without adding a new trusted component, because the
        arithmetic was already there.
      </P>

      <P>
        It is worth being precise about what it did <Em>not</Em> do. It
        catches a misclassification that unbalances the sheet. It does
        not catch a mislabelled figure that still balances, and it says
        nothing about periods or captions at all. The gap narrowed; it
        did not close.
      </P>

      <P>
        What would close it is a different kind of check, and the
        components already exist separately. Column-type detection infers
        that a column <Em>is</Em> revenue rather than a tax rate (Hulsebos
        et al.,{' '}
        <ItalicEm>
          Sherlock: A Deep Learning Approach to Semantic Data Type
          Detection
        </ItalicEm>
        , KDD 2019; Zhang et al., <ItalicEm>Sato</ItalicEm>, PVLDB 13(11),
        2020; Suhara et al.,{' '}
        <ItalicEm>
          Annotating Columns with Pre-trained Language Models
        </ItalicEm>
        , SIGMOD 2022).
      </P>

      <P>
        Unit and dimension inference reads headers and flags combinations
        that cannot be right (Abraham, R. and Erwig, M.,{' '}
        <ItalicEm>
          Automatic Detection of Dimension Errors in Spreadsheets
        </ItalicEm>
        , Journal of Visual Languages and Computing 20(4), 2009).
      </P>

      <P>
        And the deployed, standardised version of the trick we are
        already using is XBRL’s calculation linkbase, where a parent
        concept must equal the weighted sum of its children.
      </P>

      <Aside>
        XBRL US Data Quality Committee rule DQC_0118. The part worth
        stealing is not the arithmetic but the applicability: the rule
        keys on the definition linkbase rather than on labels the filer
        controls, so you cannot escape it by renaming a statement, which
        is the exact fix for our own name-triggered tier above.
      </Aside>

      <P>
        We have assembled none of it. It is the direction with the most
        left in it.
      </P>

      <H3>Recalculation</H3>

      <P>
        One headless LibreOffice, and uncached formulas are named in our
        own source as the <Em>common</Em> shape of a client MIS workbook.
      </P>

      <Aside>
        The comment reads: “last month uncached, prior months cached.”
      </Aside>

      <P>
        A formula cell with no cached value is treated as uncached
        everywhere downstream: unverified in a tie, raises in a re-sum,
        fails the identity check closed.
      </P>

      <P>
        Which means fleet verified-rate is gated in part on a headless
        conversion succeeding. Fixing recalc reliability is almost
        certainly a bigger lever on verified output than any new
        verification tier we could write.
      </P>

      <H3>Process isolation, not a VM</H3>

      <P>
        The sandbox above is a process jail: namespaces, a syscall
        filter, a cgroup. It is not a virtual machine. The honest summary
        of current practice is that process isolation is excellent
        defence in depth, and that a hardware boundary is the right{' '}
        <Em>primary</Em> boundary wherever the code being run should be
        treated as adversarial. That is why the platforms running
        arbitrary third-party agent code have converged on microVMs.
      </P>

      <Aside>
        Agache et al. “
        <ItalicEm>
          Firecracker: Lightweight Virtualization for Serverless
          Applications.
        </ItalicEm>
        ” NSDI 2020. Boot to guest init in about a tenth of a second,
        with single-digit-megabyte overhead per VM, is what turned
        per-task microVMs from aspiration into a line item.
      </Aside>

      <P>
        Our code is written by our own model rather than uploaded by a
        stranger, which is a weaker adversary. It is not <Em>no</Em>{' '}
        adversary. The model reads client workbooks, and a client
        workbook is untrusted input. The distance between “our model
        wrote this build script” and “an attacker wrote it” is one
        successful injection, and on a host where one system user serves
        ~130 profiles a kernel escape is cross-tenant.
      </P>

      <P>
        We are not treating that as settled. It is the largest guarantee
        in the design that we have argued for rather than bought.
      </P>

      <H3>Positional, not unforgeable</H3>

      <P>
        A workspace artifact isn’t a scratch path, so the scratch guard
        doesn’t apply to it. It leaves through the ordinary read gate.
        For durable artifacts the property has therefore moved from{' '}
        <Em>is in the verified set</Em> to{' '}
        <Em>is in the right directory</Em>. Verified and
        labelled-unverified copies both live there, and the record that
        distinguishes them binds status to a hash of the path rather than
        of the bytes.
      </P>

      <P>
        Not a live hole: scratch is still governed by the in-memory set,
        and unverified releases are labelled. But it is a weaker kind of
        claim than the value kernel makes, and we track it as one.
      </P>

      <H2>What’s worth copying</H2>

      <P>
        If you take nothing else from this, take these three. One we
        think is genuinely new. The other two are old results that agent
        systems have not picked up yet, which is the more useful kind of
        finding, because they are already known to work.
      </P>

      <P>
        <Strong>Total-coverage proof-carrying artifacts.</Strong>{' '}
        Classical PCC checks the claims a producer chose to make.
        Enumerate the obligation universe from the object itself
        instead, and silence becomes a failure rather than a gap. This
        transfers to any agent-produced artifact where partial
        verification is worthless: a regulatory filing, a config change
        set, a migration, a deployment manifest.
      </P>

      <P>
        <Strong>Anchor plus closed derivation calculus.</Strong> Pin one
        region to source by a machine-checkable bijection, then admit
        only derivations in a grammar you can re-execute. One anchor
        covers an arbitrarily large derived region without growing the
        TCB.
      </P>

      <P>
        <Strong>Severity by fixability.</Strong> Grade every failure by
        whether the party you are about to charge for it can actually
        act on it: a hard failure a rebuild can fix, a soft one no
        rebuild ever could, and never a false fail from the checker’s
        own uncertainty. This is the cheapest of the three to implement,
        and the one we most wish we had adopted before shipping a repair
        loop, because it is the difference between a system that
        converges and a system that spins.
      </P>

      <P>
        All three share a discipline that is easy to state and hard to
        hold:{' '}
        <Strong>
          choose the verifier that refuses more than it strictly must,
          so that every bug in it biases toward over-quarantine.
        </Strong>
      </P>

      <H2>Where this leaves us</H2>

      <P>
        We did not make the model reliable, and nothing above tries to.
        What changed is what its unreliability can reach. Every figure
        that leaves this system either has a host-side re-derivation
        standing behind it or carries a label saying it does not, and
        there is no third state.
      </P>

      <P>
        That is a narrower claim than the one we set out to make. We
        wanted the gate to withhold rather than label, and conjunctive
        tiers priced that out, so part of the guarantee now rests on a
        person reading a footer, which is a weaker place for it to rest
        than a refusal. It is the honest description of what is
        deployed rather than of what is designed, and the mistakes
        above say both why we would still make that trade and what
        would have to change for us to stop making it.
      </P>

      <P>
        What we think transfers is not the spreadsheet machinery but the
        inversion. Wherever a producer’s dominant failure is omission
        rather than assertion, checking only what it declared leaves you
        blind in exactly the region where it was careless. Enumerate the
        obligations from the artifact instead, treat silence as a
        failure of the proof rather than a gap in it, and carelessness
        stops being invisible. Nothing in that argument is about
        workbooks. It applies to a regulatory filing, a migration, a
        change set, any artifact where partial verification is worth
        close to nothing.
      </P>

      <P>
        The number this post opened with is still the whole point. A
        wrong ₹2.74 crore and a right one are indistinguishable at the
        output layer, which means correctness cannot be recovered by
        inspection afterwards; it has to be established before the
        number exists, by something that does not share the producer’s
        state, parser or arithmetic. Everything above is detail in
        service of that one sentence.
      </P>

      {/* References */}
      <section className="mt-24 border-t border-ink-border pt-12">
        <div className="micro-label">References</div>
        <h2 className="mt-4 font-sans text-2xl font-medium tracking-tight text-ink-text">
          Sources
        </h2>

        <ReferenceGroup title="Certifying algorithms and translation validation">
          <Ref>
            Blum, M. and Kannan, S.{' '}
            <ItalicEm>Designing Programs that Check Their Work.</ItalicEm>{' '}
            JACM 42(1), 1995.
          </Ref>
          <Ref>
            McConnell, Mehlhorn, Näher and Schweitzer.{' '}
            <ItalicEm>Certifying Algorithms.</ItalicEm> Computer Science
            Review 5(2), 2011.
          </Ref>
          <Ref>
            Leroy, X. <ItalicEm>A Formally Verified Compiler Back-End.</ItalicEm>{' '}
            Journal of Automated Reasoning 43(4), 2009.
          </Ref>
          <Ref>Pnueli, Siegel and Singerman. TACAS 1998.</Ref>
          <Ref>
            Necula, G. C. <ItalicEm>Proof-Carrying Code.</ItalicEm> POPL,
            1997.
          </Ref>
        </ReferenceGroup>

        <ReferenceGroup title="Code actions and agent execution">
          <Ref>
            Wang et al.{' '}
            <ItalicEm>
              Executable Code Actions Elicit Better LLM Agents.
            </ItalicEm>{' '}
            ICML 2024.
          </Ref>
        </ReferenceGroup>

        <ReferenceGroup title="Soundness, soundiness, and false-positive budgets">
          <Ref>
            Livshits et al.{' '}
            <ItalicEm>In Defense of Soundiness: A Manifesto.</ItalicEm> CACM
            58(2), 2015.
          </Ref>
          <Ref>
            Bessey et al.{' '}
            <ItalicEm>
              A Few Billion Lines of Code Later: Using Static Analysis to
              Find Bugs in the Real World.
            </ItalicEm>{' '}
            CACM 53(2), 2010.
          </Ref>
          <Ref>
            Sadowski et al.{' '}
            <ItalicEm>Tricorder: Building a Program Analysis Ecosystem.</ItalicEm>{' '}
            ICSE-SEIP 2015.
          </Ref>
        </ReferenceGroup>

        <ReferenceGroup title="Confinement and capability discipline">
          <Ref>
            Lampson, B. <ItalicEm>A Note on the Confinement Problem.</ItalicEm>{' '}
            CACM 16(10), 1973.
          </Ref>
          <Ref>
            Hardy, N. <ItalicEm>The Confused Deputy.</ItalicEm> ACM SIGOPS
            Operating Systems Review, 1988.
          </Ref>
          <Ref>
            Miller, Yee and Shapiro.{' '}
            <ItalicEm>Capability Myths Demolished.</ItalicEm> 2003.
          </Ref>
          <Ref>
            Agache et al.{' '}
            <ItalicEm>
              Firecracker: Lightweight Virtualization for Serverless
              Applications.
            </ItalicEm>{' '}
            NSDI 2020.
          </Ref>
        </ReferenceGroup>

        <ReferenceGroup title="Information flow and declassification">
          <Ref>
            Sabelfeld, A. and Myers, A. C.{' '}
            <ItalicEm>Language-Based Information-Flow Security.</ItalicEm>{' '}
            IEEE Journal on Selected Areas in Communications, 2003.
          </Ref>
          <Ref>
            Sabelfeld, A. and Sands, D.{' '}
            <ItalicEm>
              Dimensions and Principles of Declassification.
            </ItalicEm>{' '}
            CSFW 2005.
          </Ref>
        </ReferenceGroup>

        <ReferenceGroup title="Blame and semantic typing of data">
          <Ref>
            Wadler and Findler.{' '}
            <ItalicEm>Well-typed Programs Can’t Be Blamed.</ItalicEm> ESOP
            2009.
          </Ref>
          <Ref>
            Hulsebos et al.{' '}
            <ItalicEm>
              Sherlock: A Deep Learning Approach to Semantic Data Type
              Detection.
            </ItalicEm>{' '}
            KDD 2019.
          </Ref>
          <Ref>
            Zhang et al. <ItalicEm>Sato.</ItalicEm> PVLDB 13(11), 2020.
          </Ref>
          <Ref>
            Suhara et al.{' '}
            <ItalicEm>
              Annotating Columns with Pre-trained Language Models.
            </ItalicEm>{' '}
            SIGMOD 2022.
          </Ref>
          <Ref>
            Abraham, R. and Erwig, M.{' '}
            <ItalicEm>
              Automatic Detection of Dimension Errors in Spreadsheets.
            </ItalicEm>{' '}
            Journal of Visual Languages and Computing 20(4), 2009.
          </Ref>
        </ReferenceGroup>
      </section>

      <EditorsNote>
        Architecture notes traced against the deployed tree, live across
        ~130 profiles. Corrections and disagreements welcome,
        particularly on the coverage-gate framing, which we believe
        generalises well beyond spreadsheets.
      </EditorsNote>
    </EssayLayout>
  );
}
