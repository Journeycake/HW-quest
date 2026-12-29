// Runs a test as if it were late morning, so moving its clock forward never crosses midnight. Load it before anything reads the time.
const off=11-new Date().getUTCHours();process.env.TZ='Etc/GMT'+(off>0?'-':'+')+Math.abs(off);
