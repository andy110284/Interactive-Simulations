# Canvas integration

Use an Online assignment with Text Entry enabled. Assign points, deadlines and rubric in Canvas, not in the simulation identity. In the HTML editor insert:

```html
<iframe src="https://andy110284.github.io/Interactive-Simulations/ECON/NCCTC-SIM-ECON-001.html" title="The $500 Business Challenge" width="100%" height="1000" style="border:1px solid #D5DBE2;"></iframe>
<p>Generate your report, copy it, and paste it into the Canvas submission box.</p>
```

Adjust height after testing. Provide a direct link as fallback if embedding fails. Students submit through Canvas; GitHub does not receive grades or reports from this workflow. Do not enter personal or confidential data. Test every new release in Student View and SpeedGrader. The moved compatibility test now has the expected path `development/Canvas_Simulation_Test.html`; update or retire the old temporary assignment.
