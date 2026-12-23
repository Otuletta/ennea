use crate::Millis;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Clock {
    banked: Millis,
    running_since: Option<Millis>,
}

impl Clock {
    pub fn started(now: Millis) -> Self {
        Self {
            banked: Millis::ZERO,
            running_since: Some(now),
        }
    }

    pub fn elapsed(&self, now: Millis) -> Millis {
        let current = self
            .running_since
            .map_or(Millis::ZERO, |since| now.since(since));
        self.banked + current
    }

    pub fn stop(&mut self, now: Millis) {
        self.banked = self.elapsed(now);
        self.running_since = None;
    }

    pub fn resume(&mut self, now: Millis) {
        self.stop(now);
        self.running_since = Some(now);
    }
}
