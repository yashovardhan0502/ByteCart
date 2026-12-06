import { Helmet } from 'react-helmet-async';

const Meta = ({ title, description, keywords }) => {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name='description' content={description} />
      <meta name='keyword' content={keywords} />
    </Helmet>
  );
};

Meta.defaultProps = {
  title: 'Welcome To ByteCart',
  description: 'Your premier destination for the latest electronics and gadgets',
  keywords: 'electronics, buy tech, gadgets, smart devices, bytecart',
};

export default Meta;
