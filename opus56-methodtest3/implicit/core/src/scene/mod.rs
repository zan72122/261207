use crate::part::Part;
pub mod head; pub mod figure;
pub fn all() -> Vec<Part> { let mut v = vec![]; v.extend(figure::parts()); v }
