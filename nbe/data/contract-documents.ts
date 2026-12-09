/** The documents kept with every contract, in the order PIMS lists them. */
export const CONTRACT_DOCUMENTS = ["offer", "contract", "nda", "job"] as const;
export type ContractDocument = (typeof CONTRACT_DOCUMENTS)[number];

export const isContractDocument = (value: string): value is ContractDocument => (CONTRACT_DOCUMENTS as readonly string[]).includes(value);

