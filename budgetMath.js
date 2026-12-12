export function formatMoney(cents) {
    const sign = cents < 0 ? '-' : '';
    return sign + '$' + (Math.abs(cents) / 100).toFixed(2);
}

export function parseAmount(text) {
    const clean = text.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(clean)) {
        return null;
    }
    const cents = Math.round(Number(clean) * 100);
    return cents > 0 && cents <= 10000000  ? cents : null; 
}

export function splitCents(cents, people) {

    const share = Math.floor(cents / people);
    const extra = cents % people;
    const shares = [];
    for (let i = 0; i < people; i++) {
        shares.push(share + (i < extra ? 1 : 0));
    }
    return shares;
}

export function
 totalSpent(expenses) {
    return expenses.reduce((sum, e) => sum + e.cents, 0);
 }

export function getBalances(members, expenses) {
    const balances = {};
    members.forEach((m) => { balances[m] = 0;});


    expenses.forEach((e) => {
        balances[e.payer] += e.cents;
        const shares = splitCents(e.cents, e.sharedBy.length);
        e.sharedBy.forEach((m, i) => {
            balances[m] -= shares[i];
        });
    });
    return balances;
}

export function getPayments(balances) {
    const owes = [];
    const owed = [];
    Object.entries(balances).forEach(([name, cents]) => {
        if (cents < 0) {
            owes.push({name, cents: -cents});
        }
        if (cents > 0) {
            owed.push({name, cents});
        }
    });

    const payments = [];
    let i = 0;
    let j = 0;

    while (i < owes.length && j < owed.length) {
        const amount = Math.min(owes[i].cents, owed[j].cents);
        payments.push({from : owes[i].name, to: owed[j].name, cents: amount});
        owes[i].cents -= amount;
        owed[j].cents -= amount;
        if (owes[i].cents ===  0) {
            i++;
        } 
        if (owed[j].cents === 0) {
            j++;
        }
    }
    return payments;
}

 
