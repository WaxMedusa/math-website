import type { TopicId } from '../types';

export type FormulaItem = {
  title: string;
  math?: string;
  note?: string;
};

export const FORMULAS: Record<TopicId, FormulaItem[]> = {
  vectors: [
    {
      title: 'Component form',
      math: '\\vec{v}=\\overrightarrow{PQ}=\\langle x_2-x_1,\\;y_2-y_1\\rangle',
      note: 'Terminal point minus initial point.',
    },
    {
      title: 'Magnitude',
      math: '\\|\\vec{v}\\|=\\sqrt{x^2+y^2}',
      note: 'Magnitude is a length, so it is never negative.',
    },
    {
      title: 'Direction angle',
      math: '\\tan\\theta=\\frac{y}{x}',
      note: "Find the reference angle, then place θ using the signs of x and y. Add 180° in QII or QIII, and add 360° in QIV. Check the axes first, since tan θ is undefined for x = 0.",
    },
    {
      title: 'Scalar multiplication',
      math: 'k\\langle x,y\\rangle=\\langle kx,\\;ky\\rangle',
      note: 'Multiply both components by k.',
    },
    {
      title: 'Unit vector',
      math: '\\hat{u}=\\frac{\\vec{v}}{\\|\\vec{v}\\|}',
      note: 'Divide each component by the magnitude. The result has length 1 and the same direction as v.',
    },
  ],
  vvf: [
    {
      title: 'Evaluate a vector-valued function',
      math: '\\vec{r}(t)=\\langle x(t),\\;y(t)\\rangle,\\qquad \\vec{r}(t_0)=\\langle x(t_0),\\;y(t_0)\\rangle',
      note: 'Substitute t₀ into both components. The result is a point, or a position vector from the origin.',
    },
    {
      title: 'Linear path: eliminate t',
      math: 'x=a+bt,\\quad y=c+dt\\quad\\Longrightarrow\\quad t=\\frac{x-a}{b},\\quad y=c+\\frac{d}{b}(x-a)',
      note: 'The graph is a line with slope d/b. Solve the simpler component for t first.',
    },
    {
      title: 'Quadratic path: eliminate t',
      math: 'x=t+h\\quad\\Longrightarrow\\quad t=x-h',
      note: 'Substitute x − h for every t in y(t), then expand. The result is a parabola in x.',
    },
    {
      title: 'Square-root path: domain and shape',
      math: 'x=\\sqrt{t+c}\\quad\\Longrightarrow\\quad t\\ge -c,\\quad x\\ge 0',
      note: 'The radicand must be nonnegative. When you square to eliminate t, keep the restriction from the principal square root.',
    },
    {
      title: 'Domain of a vector-valued function',
      math: '\\vec{r}(t)\\text{ is defined where both }x(t)\\text{ and }y(t)\\text{ are defined}',
      note: 'Take the intersection of the domains of the two components. A square root restricts t; a denominator excludes t-values.',
    },
  ],
  projectile: [
    {
      title: 'Height model',
      math: 'h(t)=-16t^2+v_0t+h_0',
      note: 'Feet, with t in seconds. For meters, use −4.9t² + v₀t + h₀. Initial height is h₀; initial upward velocity is v₀.',
    },
    {
      title: 'Time to maximum height',
      math: 't_{\\max}=-\\frac{b}{2a}=\\frac{v_0}{32}',
      note: 'The maximum height occurs at the vertex of the parabola.',
    },
    {
      title: 'Maximum height',
      math: 'h_{\\max}=h\\left(\\frac{v_0}{32}\\right)=h_0+\\frac{v_0^2}{64}',
      note: 'Find the time first, then substitute it into h(t).',
    },
    {
      title: 'Landing time',
      math: '-16t^2+v_0t+h_0=0',
      note: 'Solve for t, then keep the positive solution. The negative root is outside the real situation.',
    },
    {
      title: 'Height at a given time',
      math: 'h(k)=-16k^2+v_0k+h_0',
      note: 'Square k before multiplying by −16. Follow order of operations.',
    },
  ],
  'line-forms': [
    {
      title: 'Slope through two points',
      math: 'm=\\frac{y_2-y_1}{x_2-x_1}',
      note: 'Keep the points in the same order in the numerator and denominator.',
    },
    {
      title: 'Slope-intercept form',
      math: 'y=mx+b',
      note: 'm is the slope and b is the y-intercept.',
    },
    {
      title: 'Point-slope form',
      math: 'y-y_1=m(x-x_1)',
      note: 'Use when you know a point and the slope. Distribute and solve for y to reach slope-intercept form.',
    },
    {
      title: 'Standard form',
      math: 'Ax+By=C\\qquad\\Longrightarrow\\qquad m=-\\frac{A}{B},\\quad b=\\frac{C}{B}',
      note: 'A and B are not both zero. Solve for y to read the slope and y-intercept.',
    },
    {
      title: 'Parallel and perpendicular lines',
      math: 'm_{\\parallel}=m,\\qquad m_{\\perp}=-\\frac{1}{m}',
      note: 'Perpendicular slopes multiply to −1. Flip the fraction and change the sign.',
    },
    {
      title: 'Horizontal and vertical lines',
      math: 'y=b\\;\\text{(slope 0)},\\qquad x=a\\;\\text{(slope undefined)}',
      note: 'A vertical line is not a function.',
    },
  ],
  'linear-inequalities': [
    {
      title: 'Solve like an equation, with one extra rule',
      math: 'ax+b<c\\quad\\Longrightarrow\\quad x<\\frac{c-b}{a}\\;\\;(a>0)',
      note: 'Add or subtract the same amount from both sides. Multiply or divide by a positive number and keep the sign. Multiply or divide by a negative number and flip the inequality sign.',
    },
    {
      title: 'Flip example',
      math: '-2x>6\\quad\\Longrightarrow\\quad x<-3',
      note: 'Dividing by −2 reverses the direction of the inequality.',
    },
    {
      title: 'Compound inequality',
      math: 'a<bx+c\\le d',
      note: 'Perform each step on all three parts. If you multiply or divide by a negative number, flip both signs.',
    },
    {
      title: 'Two-variable boundary',
      math: 'y>mx+b\\;\\text{: dashed, shade above}',
      note: 'Use a dashed line for < or > and a solid line for ≤ or ≥. For y < mx + b, shade below.',
    },
    {
      title: 'Standard-form boundary',
      math: 'Ax+By<C',
      note: 'Solve for y first. Dividing by a negative B flips the inequality sign. Then use the boundary and shading rules.',
    },
    {
      title: 'Test a point',
      math: '\\text{Substitute }(x,y)\\text{ into the inequality}',
      note: 'If the result is true, the point lies in the shaded region. If it is false, the point is not a solution.',
    },
  ],
  'linear-systems': [
    {
      title: 'Substitution',
      note: 'Solve one equation for one variable. Substitute the expression into the other equation. Solve, then back-substitute for the first variable.',
    },
    {
      title: 'Elimination',
      note: 'Multiply one or both equations so a variable has opposite coefficients. Add the equations to eliminate it. Solve for the remaining variable, then back-substitute.',
    },
    {
      title: 'Number of solutions',
      math: '\\text{same slope, different intercepts}\\;\\Longrightarrow\\;\\text{no solution}',
      note: 'Different slopes give exactly one solution. Same slope and same intercept give infinitely many solutions because the equations describe the same line.',
    },
    {
      title: 'Translate a word problem',
      note: 'Write one equation for the total count and one equation for the total value. Define each variable in words before writing the system.',
    },
    {
      title: 'Break-even',
      math: 'R(x)=C(x)',
      note: 'Set revenue equal to cost and solve for x. The break-even point is (x, R(x)).',
    },
  ],
  'solving-quadratics': [
    {
      title: 'Zero product property',
      math: 'AB=0\\quad\\Longleftrightarrow\\quad A=0\\;\\text{or}\\;B=0',
      note: 'Get zero on one side, factor, and set each factor equal to zero.',
    },
    {
      title: 'Square root property',
      math: '(x-h)^2=k\\quad\\Longrightarrow\\quad x=h\\pm\\sqrt{k}\\quad(k\\ge 0)',
      note: 'Include both the positive and negative square roots.',
    },
    {
      title: 'Quadratic formula',
      math: 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}',
      note: 'Write the equation as ax² + bx + c = 0 first. The denominator is 2a.',
    },
    {
      title: 'Discriminant',
      math: 'D=b^2-4ac',
      note: 'D > 0 gives two real solutions. D = 0 gives one real solution. D < 0 gives two nonreal complex solutions.',
    },
    {
      title: 'Complex square roots',
      math: 'D<0\\quad\\Longrightarrow\\quad \\sqrt{D}=i\\sqrt{|D|}',
      note: 'Use this when a quadratic has no real solutions but the exam asks for all complex solutions.',
    },
  ],
  'quadratic-forms': [
    {
      title: 'Vertex form',
      math: 'y=a(x-h)^2+k',
      note: 'Vertex is (h, k). Axis of symmetry is x = h. If a > 0, the graph opens up. If a < 0, it opens down.',
    },
    {
      title: 'Range from vertex form',
      math: 'a>0:\\;[k,\\infty)\\qquad a<0:\\;(-\\infty,k]',
      note: 'The domain of every quadratic is all real numbers.',
    },
    {
      title: 'Standard form',
      math: 'y=ax^2+bx+c,\\qquad h=-\\frac{b}{2a},\\qquad k=y(h)',
      note: 'Find the x-coordinate of the vertex first, then substitute it to find the y-coordinate. The y-intercept is c.',
    },
    {
      title: 'Factored form',
      math: 'y=a(x-r)(x-s)',
      note: 'The x-intercepts are r and s. The axis of symmetry is x = (r + s)/2, halfway between the zeros.',
    },
    {
      title: 'Find intercepts',
      math: 'y\\text{-intercept: set }x=0\\qquad x\\text{-intercepts: set }y=0',
      note: 'A quadratic can have 0, 1, or 2 x-intercepts.',
    },
  ],
  complex: [
    {
      title: 'The imaginary unit',
      math: 'i=\\sqrt{-1},\\qquad i^2=-1',
      note: 'Use i² = −1 whenever a product contains i².',
    },
    {
      title: 'Powers of i',
      math: 'i^1=i,\\quad i^2=-1,\\quad i^3=-i,\\quad i^4=1',
      note: 'The cycle repeats every 4 powers. Divide the exponent by 4 and use the remainder.',
    },
    {
      title: 'Add and subtract',
      math: '(a+bi)\\pm(c+di)=(a\\pm c)+(b\\pm d)i',
      note: 'Combine real parts with real parts and imaginary parts with imaginary parts.',
    },
    {
      title: 'Multiply',
      math: '(a+bi)(c+di)=(ac-bd)+(ad+bc)i',
      note: 'FOIL the binomials, then replace i² with −1.',
    },
    {
      title: 'Conjugate and division',
      math: '\\frac{a+bi}{c+di}\\cdot\\frac{c-di}{c-di}=\\frac{(a+bi)(c-di)}{c^2+d^2}',
      note: 'Multiply the numerator and denominator by the conjugate of the denominator. The new denominator is a real number.',
    },
    {
      title: 'Complex roots of a quadratic',
      math: 'x=\\frac{-b\\pm i\\sqrt{|D|}}{2a}\\qquad(D<0)',
      note: 'The roots come in conjugate pairs a ± bi.',
    },
  ],
  'poly-roots': [
    {
      title: 'Factor theorem',
      math: 'P(c)=0\\quad\\Longleftrightarrow\\quad (x-c)\\text{ is a factor of }P(x)',
      note: 'A remainder of 0 means the divisor is a factor.',
    },
    {
      title: 'Remainder theorem',
      math: '\\text{Remainder of }P(x)\\div(x-c)=P(c)',
      note: 'Synthetic division by x − c uses c, not −c.',
    },
    {
      title: 'Synthetic division',
      math: '\\begin{array}{r|rrrr}c & a_3 & a_2 & a_1 & a_0\\\\ \\hline & a_3 & b_1 & b_0 & r\\end{array}',
      note: 'Bring down the leading coefficient. Multiply by c, write the product under the next coefficient, and add. Repeat. The last number is the remainder.',
    },
    {
      title: 'Factor by grouping',
      math: 'x^3-cx^2-d^2x+cd^2=x^2(x-c)-d^2(x-c)',
      note: 'Factor the greatest common factor from each pair, then factor the common binomial.',
    },
    {
      title: 'Difference of squares',
      math: 'x^2-d^2=(x-d)(x+d)',
      note: 'Use this after synthetic division leaves a quadratic with no linear term.',
    },
    {
      title: 'Rational Root Theorem',
      math: '\\text{possible zeros}=\\pm\\frac{p}{q}',
      note: 'p divides the constant term and q divides the leading coefficient. Test candidates until one gives remainder 0.',
    },
  ],
  'poly-graphs': [
    {
      title: 'End behavior from the leading term',
      math: 'P(x)=ax^n+\\cdots',
      note: 'Even degree: both ends point the same way. Odd degree: the ends point in opposite directions. Positive a sends the right end up. Negative a sends the right end down.',
    },
    {
      title: 'End behavior summary',
      math: '\\begin{array}{c|c|c}\\text{degree} & a>0 & a<0\\\\ \\hline \\text{even} & \\text{up, up} & \\text{down, down}\\\\ \\text{odd} & \\text{down, up} & \\text{up, down}\\end{array}',
      note: 'Left end first, right end second. The table lists behavior as x → −∞, then x → ∞.',
    },
    {
      title: 'Multiplicity and x-axis behavior',
      math: '\\text{odd multiplicity}\\Rightarrow\\text{crosses},\\qquad \\text{even multiplicity}\\Rightarrow\\text{touches and turns}',
      note: 'Multiplicity 1 crosses straight through. Multiplicity 3 or higher flattens as it crosses.',
    },
    {
      title: 'Degree and leading coefficient from factored form',
      math: 'f(x)=a(x-r_1)^{m_1}(x-r_2)^{m_2}\\cdots',
      note: 'Degree = m₁ + m₂ + … . Leading coefficient = a.',
    },
    {
      title: 'Graph checklist',
      math: '\\text{degree},\\;\\text{leading coefficient},\\;\\text{zeros and multiplicities},\\;\\text{y-intercept}',
      note: 'Set x = 0 for the y-intercept. A polynomial of degree n has at most n − 1 turning points.',
    },
  ],
  'rational-asymptotes': [
    {
      title: 'Domain',
      note: 'Set the original denominator equal to zero and exclude those values. Zeros of the numerator do not restrict the domain.',
    },
    {
      title: 'Holes',
      math: '\\text{common factor }(x-a)\\quad\\Longrightarrow\\quad\\text{hole at }x=a',
      note: 'Cancel the common factor. The x-value is still excluded from the domain. To find the hole’s y-coordinate, substitute a into the simplified function.',
    },
    {
      title: 'Vertical asymptote',
      note: 'After canceling common factors, set each remaining denominator factor equal to zero. A factor that cancels gives a hole, not a vertical asymptote.',
    },
    {
      title: 'Horizontal asymptote',
      math: '\\begin{array}{ll}\\deg N<\\deg D & y=0\\\\ \\deg N=\\deg D & y=\\dfrac{\\text{lead }N}{\\text{lead }D}\\\\ \\deg N>\\deg D & \\text{no horizontal asymptote}\\end{array}',
      note: 'Compare the degrees before dividing the leading coefficients.',
    },
    {
      title: 'Slant asymptote',
      note: 'When the numerator is exactly one degree higher than the denominator, divide. The quotient, without the remainder, is the slant asymptote. If the remainder is 0, the graph has a hole instead.',
    },
    {
      title: 'Domain and range of a parent transform',
      math: 'f(x)=\\frac{a}{x-h}+k\\quad\\Longrightarrow\\quad x\\ne h,\\;y\\ne k',
      note: 'The same domain and range rules apply to a/(x − h)² + k when a ≠ 0.',
    },
  ],
  'rational-graphs': [
    {
      title: 'Parent y = 1/x',
      math: '\\text{asymptotes }x=0,\\;y=0',
      note: 'Branches sit in quadrants I and III. The ends are opposite: one side of the vertical asymptote goes up, the other goes down.',
    },
    {
      title: 'Parent y = 1/x²',
      math: '\\text{asymptotes }x=0,\\;y=0',
      note: 'Both branches arch toward the same direction. For y = 1/x², both sides of the vertical asymptote go up.',
    },
    {
      title: 'Transform the parents',
      math: 'f(x)=\\frac{a}{x-h}+k\\quad\\text{or}\\quad f(x)=\\frac{a}{(x-h)^2}+k',
      note: 'Vertical asymptote x = h. Horizontal asymptote y = k. h shifts left or right; k shifts up or down; a stretches or compresses vertically and reflects across the x-axis when a < 0.',
    },
    {
      title: 'Move a point',
      math: '(x,y)\\quad\\longmapsto\\quad(x+h,\\;ay+k)',
      note: 'Stretch or reflect first, then shift. The point (1, 1) is on both parent graphs.',
    },
    {
      title: 'Direction near the vertical asymptote',
      math: '\\frac{a}{x-h}:\\;\\;x\\to h^+\\Rightarrow\\operatorname{sign}(a)\\infty\\qquad \\frac{a}{(x-h)^2}:\\;\\;x\\to h^{\\pm}\\Rightarrow\\operatorname{sign}(a)\\infty',
      note: 'For 1/x, the two sides go in opposite directions. For 1/x², both sides go the same way as the sign of a.',
    },
  ],
  'rational-expressions': [
    {
      title: 'Simplify',
      note: 'Factor the numerator and denominator completely. Cancel common factors only. A factor is a product; a term is separated by + or −, so you cannot cancel individual terms.',
    },
    {
      title: 'Multiply',
      math: '\\frac{A}{B}\\cdot\\frac{C}{D}=\\frac{AC}{BD}',
      note: 'Factor first, cancel across numerators and denominators, then multiply what remains.',
    },
    {
      title: 'Divide',
      math: '\\frac{A}{B}\\div\\frac{C}{D}=\\frac{A}{B}\\cdot\\frac{D}{C}',
      note: 'Multiply by the reciprocal of the second fraction. Note that C cannot be 0.',
    },
    {
      title: 'Add or subtract',
      math: '\\frac{A}{B}\\pm\\frac{C}{D}=\\frac{AD\\pm BC}{BD}',
      note: 'Rewrite each fraction with the least common denominator. Combine only the numerators. Distribute a negative sign across the whole second numerator.',
    },
    {
      title: 'Excluded values',
      math: '\\text{excluded values make an original denominator }0',
      note: 'A simplified expression can look defined at a value that the original expression excluded. Keep the original restrictions in mind.',
    },
  ],
  'rational-equations': [
    {
      title: 'Clear the denominators',
      math: '\\text{Multiply every term by the LCD}',
      note: 'Multiply the entire equation by the least common denominator, then solve the resulting polynomial equation.',
    },
    {
      title: 'Reject extraneous solutions',
      math: '\\text{candidate makes a denominator }0\\quad\\Longrightarrow\\quad\\text{reject it}',
      note: 'List the excluded values before solving. Check every candidate in the original equation. If every candidate is rejected, the equation has no solution.',
    },
    {
      title: 'Rational inequality',
      note: 'Move all terms to one side so the other side is 0. Combine into a single fraction. Find the zeros of the numerator and the zeros of the denominator. These are the critical values.',
    },
    {
      title: 'Sign chart',
      note: 'Plot the critical values on a number line. Test one value in each interval. Choose the intervals that make the inequality true. The denominator’s zeros are never included. Numerator zeros are included only for ≥ or ≤.',
    },
    {
      title: 'Do not cross-multiply an inequality',
      note: 'The denominator’s sign can change, and that can flip the inequality. Bring everything to one side and use a sign chart instead.',
    },
  ],
};
